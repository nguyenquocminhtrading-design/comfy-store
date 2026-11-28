import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { getProduct } from "@/lib/products";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

type IncomingOrder = {
  customer?: {
    name?: unknown;
    phone?: unknown;
    email?: unknown;
    address?: unknown;
    note?: unknown;
  };
  items?: Array<{ id?: unknown; quantity?: unknown }>;
  consent?: unknown;
};

type StoredOrder = {
  orderId: string;
  createdAt: string;
  status: string;
  customer: { name: string; phone: string; email: string; address: string; note: string };
  items: Array<{ id: string; name: string; quantity: number; unitPrice: number }>;
  subtotal: number;
  shipping: string;
};

const ORDERS_FILE = path.join(process.cwd(), "data", "orders.json");
const NOTIFICATION_EMAIL = "10323052@student.vgu.edu.vn";
let writeQueue: Promise<void> = Promise.resolve();

const text = (value: unknown, maxLength: number) =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

async function saveOrder(order: StoredOrder) {
  const task = writeQueue.then(async () => {
    await mkdir(path.dirname(ORDERS_FILE), { recursive: true });
    let orders: StoredOrder[] = [];
    try {
      orders = JSON.parse(await readFile(ORDERS_FILE, "utf8")) as StoredOrder[];
      if (!Array.isArray(orders)) throw new Error("Order store must contain an array");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    const tempFile = `${ORDERS_FILE}.${process.pid}.tmp`;
    await writeFile(tempFile, JSON.stringify([...orders, order], null, 2), { encoding: "utf8", mode: 0o600 });
    await rename(tempFile, ORDERS_FILE);
  });
  writeQueue = task.then(() => undefined, () => undefined);
  await task;
}

function canSendEmail() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as IncomingOrder;
    const name = text(body.customer?.name, 100);
    const phone = text(body.customer?.phone, 30);
    const email = text(body.customer?.email, 160).toLowerCase();
    const address = text(body.customer?.address, 300);
    const note = text(body.customer?.note, 300);

    if (
      name.length < 2 ||
      !/^\+?(?:84|0)\d{8,10}$/.test(phone.replace(/[\s().-]/g, "")) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      address.length < 8 ||
      body.consent !== true
    ) {
      return NextResponse.json(
        { error: "Vui lòng kiểm tra thông tin liên hệ, địa chỉ và xác nhận quyền riêng tư." },
        { status: 400 },
      );
    }

    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 2) {
      return NextResponse.json({ error: "Giỏ hàng không hợp lệ." }, { status: 400 });
    }

    const items = body.items.map((item) => {
      const product = getProduct(String(item.id ?? ""));
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 30) return null;
      return { product, quantity };
    });

    if (items.some((item) => !item)) {
      return NextResponse.json({ error: "Sản phẩm hoặc số lượng không hợp lệ." }, { status: 400 });
    }

    const validItems = items as Array<NonNullable<(typeof items)[number]>>;
    const total = validItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const orderId = `CF-${new Date().toISOString().slice(2, 10).replaceAll("-", "")}-${
      Math.random().toString(36).slice(2, 6).toUpperCase()
    }`;
    const createdAt = new Date().toISOString();
    const orderLines = validItems
      .map(({ product, quantity }) => `${product.name} × ${quantity}`)
      .join("; ");
    const order: StoredOrder = {
      orderId,
      createdAt,
      status: "Chờ thanh toán / Pending payment",
      customer: { name, phone, email, address, note },
      items: validItems.map(({ product, quantity }) => ({
        id: product.id,
        name: product.name,
        quantity,
        unitPrice: product.price,
      })),
      subtotal: total,
      shipping: "Phí giao hàng chờ xác nhận / Delivery fee to be confirmed",
    };

    await saveOrder(order);

    let emailSent = false;
    if (canSendEmail()) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
      });
      try {
        await transporter.sendMail({
          from: process.env.ORDER_EMAIL_FROM || process.env.SMTP_USER,
          to: NOTIFICATION_EMAIL,
          subject: `Đơn Comfy ${orderId} · ${total.toLocaleString("vi-VN")}đ`,
          text: [
            `Mã đơn: ${orderId}`,
            `Trạng thái: ${order.status}`,
            `Khách hàng: ${name}`,
            `Điện thoại: ${phone}`,
            `Email: ${email}`,
            `Địa chỉ: ${address}`,
            `Sản phẩm: ${orderLines}`,
            `Tổng tiền hàng, chưa gồm phí giao: ${total.toLocaleString("vi-VN")}đ`,
            `Ghi chú: ${note || "—"}`,
            `Lưu trên máy tại: ${ORDERS_FILE}`,
          ].join("\n"),
        });
        emailSent = true;
      } catch {
        emailSent = false;
      }
    }

    return NextResponse.json({
      orderId,
      total,
      emailSent,
      payment: {
        bankName: process.env.NEXT_PUBLIC_BANK_NAME || "",
        account: process.env.NEXT_PUBLIC_BANK_ACCOUNT || "",
        accountHolder: process.env.NEXT_PUBLIC_BANK_ACCOUNT_HOLDER || "",
        qrUrl: process.env.NEXT_PUBLIC_PAYMENT_QR_URL || "",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Chưa thể ghi nhận đơn hàng. Vui lòng thử lại sau ít phút." },
      { status: 500 },
    );
  }
}
