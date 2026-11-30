import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { getProduct } from "@/lib/products";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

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

const NOTIFICATION_EMAIL = "10323052@student.vgu.edu.vn";
const text = (value: unknown, maxLength: number) =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

function canSendEmail() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

export async function POST(request: Request) {
  let body: IncomingOrder;
  try {
    body = (await request.json()) as IncomingOrder;
  } catch {
    return NextResponse.json({ error: "Nội dung đơn hàng không hợp lệ." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Nội dung đơn hàng không hợp lệ." }, { status: 400 });
  }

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
    if (!item || typeof item !== "object") return null;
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

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
    return NextResponse.json(
      { error: "Hệ thống nhận đơn chưa được cấu hình. Vui lòng liên hệ Comfy để đặt hàng." },
      { status: 503 },
    );
  }

  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.rpc("create_comfy_order", {
      p_order: {
        order_code: orderId,
        created_at: createdAt,
        customer_name: name,
        customer_phone: phone,
        customer_email: email,
        delivery_address: address,
        customer_note: note,
        subtotal: total,
      },
      p_items: validItems.map(({ product, quantity }) => ({
        product_id: product.id,
        product_name: product.name,
        quantity,
        unit_price: product.price,
      })),
    });

    if (error) {
      return NextResponse.json(
        { error: "Chưa lưu được đơn hàng. Vui lòng thử lại sau ít phút." },
        { status: 503 },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Chưa kết nối được nơi lưu đơn hàng. Vui lòng thử lại sau ít phút." },
      { status: 503 },
    );
  }

  let emailSent = false;
  if (canSendEmail()) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
      });
      await transporter.sendMail({
        from: process.env.ORDER_EMAIL_FROM || process.env.SMTP_USER,
        to: NOTIFICATION_EMAIL,
        subject: `Đơn Comfy ${orderId} · ${total.toLocaleString("vi-VN")}đ`,
        text: [
          `Mã đơn: ${orderId}`,
          "Trạng thái: Chờ thanh toán / Pending payment",
          `Khách hàng: ${name}`,
          `Điện thoại: ${phone}`,
          `Email: ${email}`,
          `Địa chỉ: ${address}`,
          `Sản phẩm: ${orderLines}`,
          `Tổng tiền hàng, chưa gồm phí giao: ${total.toLocaleString("vi-VN")}đ`,
          `Ghi chú: ${note || "—"}`,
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
}
