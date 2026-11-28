import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Comfy — Băng vệ sinh từ bã mía và sợi tre",
  description:
    "Tìm hiểu hai dòng băng vệ sinh Comfy từ bã mía và sợi tre. Chọn Pure Day hoặc Overnight và đặt hàng tại TP.HCM.",
  openGraph: {
    title: "Comfy — Băng vệ sinh từ bã mía và sợi tre",
    description: "Hai lựa chọn cho ban ngày và ban đêm, từ 25.000đ mỗi gói.",
    type: "website",
  },
  other: {
    "page-type": "product",
    "site-kind": "other",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" data-type="product" data-radius="soft" data-motion="reduced-aware">
      <body>{children}</body>
    </html>
  );
}
