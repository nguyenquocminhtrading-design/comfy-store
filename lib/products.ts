export const products = [
  {
    id: "pure-day",
    name: "Comfy Pure Day",
    shortName: "Pure Day",
    use: "Ban ngày · Daytime",
    pieces: 8,
    length: 23,
    price: 25_000,
    imagePosition: "33% 56%",
    descriptionVi: "Băng vệ sinh ban ngày, 23 cm, quy cách 8 miếng mỗi gói.",
    descriptionEn: "Daytime pads, 23 cm long, with 8 pads in each pack.",
  },
  {
    id: "overnight",
    name: "Comfy Overnight",
    shortName: "Overnight",
    use: "Ban đêm · Overnight",
    pieces: 4,
    length: 31,
    price: 25_000,
    imagePosition: "72% 56%",
    descriptionVi: "Băng vệ sinh dùng ban đêm, 31 cm, quy cách 4 miếng mỗi gói.",
    descriptionEn: "Overnight pads, 31 cm long, with 4 pads in each pack.",
  },
] as const;

export type ProductId = (typeof products)[number]["id"];

export function getProduct(id: string) {
  return products.find((product) => product.id === id);
}

export function formatPrice(amount: number, language: "vi" | "en" = "vi") {
  return new Intl.NumberFormat(language === "vi" ? "vi-VN" : "en-US", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}
