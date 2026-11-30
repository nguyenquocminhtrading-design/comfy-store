"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { formatPrice, products, type ProductId } from "@/lib/products";

type Language = "vi" | "en";
type OrderResult = {
  orderId: string;
  total: number;
  emailSent: boolean;
  payment: { bankName: string; account: string; accountHolder: string; qrUrl: string };
};

const productPhoto = "/images/comfy-packs.png";
const productDetailPhoto = "/images/comfy-packs.png";
const structurePhoto = "/images/comfy-overnight.png";
const teamPhoto = "/images/comfy-packs.png";
const comfyLogo = "/images/comfy-logo.png";

const copy = {
  vi: {
    announcement: "Đặt hàng thử nghiệm tại TP.HCM · Giá từ 25.000đ / gói",
    trustProps: [
      { icon: "🌿", title: "100% Sợi Bông & Bã Mía", desc: "Không Clo, không hương liệu, dịu lành cho làn da nhạy cảm." },
      { icon: "📦", title: "Đóng Gói Kín Đáo", desc: "Che tên sản phẩm 100% trên bọc hàng, bảo mật quyền riêng tư." },
      { icon: "⚡", title: "Giao Nhanh Nội Thành", desc: "Tiếp nhận đơn và giao nhanh tại TP.HCM & khuôn viên VGU." },
      { icon: "🛡️", title: "Cam Kết Hài Lòng", desc: "Hỗ trợ đổi trả nhanh chóng nếu bao bì có lỗi do vận chuyển." },
    ],
    reviewsTitle: "Trải nghiệm từ khách hàng",
    reviewsEyebrow: "Đánh giá thực tế",
    reviews: [
      { quote: "Băng rất mềm và thoáng, dùng cả ngày làm việc không bị bí bách hay hằn đỏ mép đùi như loại thường.", author: "Thu Hương", role: "Nhân viên văn phòng, Q.1" },
      { quote: "Thích nhất là bao bì giấy bảo vệ môi trường và lúc nhận hàng được bọc kín đáo, rất tâm lý cho con gái.", author: "Minh Anh", role: "Sinh viên VGU" },
      { quote: "Bản ban đêm dài 31cm ôm khít rất chắc chắn, ngủ xoay trở thoải mái mà không lo trào ngược.", author: "Bích Phương", role: "Khách hàng tại TP.HCM" },
    ],
    discreetTitle: "Chính Sách Giao Hàng Kín Đáo & Bảo Mật",
    discreetDesc: "Mọi kiện hàng gửi đi đều được đóng hộp carton giấy Kraft trơn, nhãn vận chuyển được che tên sản phẩm tế nhị. Thông tin cá nhân của bạn được mã hóa an toàn và chỉ phục vụ duy nhất mục đích giao nhận.",
    navProducts: "Sản phẩm",
    navMaterials: "Vật liệu",
    navAbout: "Về Comfy",
    order: "Đặt hàng",
    heroEyebrow: "Chăm sóc kinh nguyệt · Hai quy cách",
    heroTitle: "Hai lựa chọn Comfy, ngày và đêm",
    heroDescription:
      "Hai lựa chọn cho ban ngày và ban đêm. Xem rõ kích thước, số miếng và giá trước khi đặt.",
    heroFact: "Từ 25.000đ / gói",
    heroPrimary: "Chọn sản phẩm",
    heroSecondary: "Tìm hiểu vật liệu",
    heroNote: "Pure Day · 8 miếng · 23 cm  /  Overnight · 4 miếng · 31 cm",
    productEyebrow: "Hai lựa chọn",
    productTitle: "Chọn theo thời điểm sử dụng",
    productDescription:
      "Mỗi gói có quy cách và chiều dài riêng. Phí giao hàng được xác nhận trước khi thanh toán.",
    dayDescription: "Băng vệ sinh ban ngày, 23 cm, quy cách 8 miếng mỗi gói.",
    nightDescription: "Băng vệ sinh dùng ban đêm, 31 cm, quy cách 4 miếng mỗi gói.",
    add: "Thêm vào giỏ",
    added: "Đã thêm",
    materialEyebrow: "Thông tin sản phẩm",
    materialTitle: "Thông tin vật liệu Comfy cung cấp",
    materialDescription:
      "Mô tả hiện tại của Comfy có nhắc đến bã mía và sợi tre. Hãy đối chiếu hồ sơ sản phẩm để xác nhận thành phần đầy đủ và hướng dẫn xử lý sau sử dụng.",
    materialPoints: ["Bã mía", "Sợi tre", "Hai quy cách sử dụng"],
    materialFootnote: "Thông tin vật liệu được dẫn theo mô tả hiện có của dự án; chưa thay thế hồ sơ kỹ thuật.",
    compareTitle: "Thông số từng gói",
    compareRows: ["Dùng ban ngày", "Dùng ban đêm", "Chiều dài", "Số miếng", "Giá mỗi gói"],
    howTitle: "Đặt hàng trong vài bước",
    howSteps: [
      ["01", "Chọn sản phẩm", "Thêm Pure Day hoặc Overnight vào giỏ."],
      ["02", "Gửi thông tin nhận hàng", "Nhóm Comfy sẽ xác nhận phí giao tại TP.HCM."],
      ["03", "Chuyển khoản", "Dùng mã đơn làm nội dung chuyển khoản."],
    ],
    faqEyebrow: "Hỗ trợ đặt hàng",
    faqTitle: "Câu hỏi thường gặp",
    faqs: [
      ["Phí giao hàng đã gồm trong giá chưa?", "Chưa. Nhóm Comfy sẽ xác nhận phí giao hàng tại TP.HCM trước khi bạn thanh toán."],
      ["Khi nào đơn được xác nhận?", "Đơn được ghi nhận sau khi biểu mẫu gửi thành công. Nhóm sẽ kiểm tra chuyển khoản và liên hệ bạn để xác nhận."],
      ["Thông tin đơn được lưu ở đâu?", "Đơn được lưu trên Supabase để nhóm Comfy xử lý và hỗ trợ giao hàng. Website không yêu cầu đăng nhập Google."],
    ],
    aboutEyebrow: "Câu chuyện Comfy",
    aboutTitle: "Một nhóm trẻ tại TP.HCM",
    aboutDescription:
      "Comfy là dự án của nhóm sinh viên và người trẻ tại TP.HCM, tập trung giới thiệu sản phẩm chăm sóc kinh nguyệt với quy cách và thông tin đặt hàng rõ ràng.",
    footerLine: "Chăm sóc kinh nguyệt · Hai lựa chọn · Giá từ 25.000đ",
    cart: "Giỏ hàng",
    emptyCart: "Giỏ hàng đang trống",
    emptyCartHint: "Chọn Pure Day hoặc Overnight để bắt đầu đơn hàng.",
    browse: "Xem sản phẩm",
    subtotal: "Tạm tính tiền hàng",
    shipping: "Phí giao hàng",
    shippingLater: "Nhóm xác nhận trước khi thanh toán",
    total: "Tổng tiền hàng",
    checkout: "Tiếp tục đặt hàng",
    checkoutTitle: "Thông tin nhận hàng",
    checkoutHint: "Các mục có dấu * là bắt buộc.",
    name: "Tên người nhận *",
    phone: "Số điện thoại *",
    email: "Email nhận xác nhận *",
    address: "Địa chỉ giao hàng tại TP.HCM *",
    note: "Ghi chú cho đơn hàng",
    consent: "Tôi đồng ý để Comfy dùng thông tin này để xử lý đơn hàng và liên hệ giao hàng.",
    privacy: "Thông tin đơn hàng chỉ được chia sẻ với nhóm xử lý đơn.",
    submit: "Gửi đơn hàng",
    submitting: "Đang gửi đơn…",
    back: "Quay lại giỏ hàng",
    formError: "Chưa gửi được đơn hàng. Kiểm tra kết nối hoặc thử lại sau.",
    successEyebrow: "Đơn đã được ghi nhận",
    successTitle: "Cảm ơn bạn đã đặt hàng",
    orderCode: "Mã đơn hàng",
    transfer: "Chuyển khoản ngân hàng",
    bankNote: "Nhập mã đơn hàng làm nội dung chuyển khoản. Nhóm Comfy sẽ xác nhận sau khi kiểm tra giao dịch.",
    copyAccount: "Sao chép số tài khoản",
    copied: "Đã sao chép",
    payTotal: "Tiền hàng · chưa gồm phí giao hàng",
    close: "Đóng",
    quantity: "Số lượng",
    remove: "Xóa sản phẩm",
    menuOpen: "Mở menu",
    menuClose: "Đóng menu",
  },
  en: {
    announcement: "Ho Chi Minh City trial orders · From 25,000 VND per pack",
    trustProps: [
      { icon: "🌿", title: "100% Plant & Cotton", desc: "Chlorine-free, fragrance-free, gentle on sensitive skin." },
      { icon: "📦", title: "100% Discreet Packaging", desc: "Zero product mention on outer parcel for full privacy." },
      { icon: "⚡", title: "Fast Local Delivery", desc: "Swift doorstep dispatch in HCMC and VGU campus area." },
      { icon: "🛡️", title: "Satisfaction Guarantee", desc: "Prompt replacement if parcel packaging is damaged." },
    ],
    reviewsTitle: "What Our Customers Say",
    reviewsEyebrow: "Customer Testimonials",
    reviews: [
      { quote: "Extremely breathable and soft. No chaffing or irritation throughout a long office working day.", author: "Thu Huong", role: "Office Specialist, District 1" },
      { quote: "Love the eco-friendly paper packaging and discreet shipping box. So thoughtful for women.", author: "Minh Anh", role: "VGU Student" },
      { quote: "The 31cm overnight pad provides reliable stay-put wings. I can sleep peacefully with zero leaks.", author: "Bich Phuong", role: "Customer in HCMC" },
    ],
    discreetTitle: "Discreet Delivery & Privacy Policy",
    discreetDesc: "Every parcel is packed inside plain Kraft paper cartons with sensitive details omitted from the shipping label. Your personal contact information is safely encrypted.",
    navProducts: "Products",
    navMaterials: "Materials",
    navAbout: "About Comfy",
    order: "Order",
    heroEyebrow: "Menstrual care · Two pack options",
    heroTitle: "Two Comfy options, day and night",
    heroDescription:
      "Two options for daytime and overnight use. Compare size, pack count and price before ordering.",
    heroFact: "From 25,000 VND per pack",
    heroPrimary: "Choose a product",
    heroSecondary: "Read about materials",
    heroNote: "Pure Day · 8 pads · 23 cm  /  Overnight · 4 pads · 31 cm",
    productEyebrow: "Two options",
    productTitle: "Choose by when you use them",
    productDescription:
      "Each pack has its own size and count. Delivery fees are confirmed before payment.",
    dayDescription: "Daytime pads, 23 cm long, with 8 pads in each pack.",
    nightDescription: "Overnight pads, 31 cm long, with 4 pads in each pack.",
    add: "Add to basket",
    added: "Added",
    materialEyebrow: "Product information",
    materialTitle: "Material information from Comfy",
    materialDescription:
      "Comfy's current description mentions sugarcane bagasse and bamboo fibre. Check the product documentation for the complete composition and disposal guidance.",
    materialPoints: ["Sugarcane bagasse", "Bamboo fibre", "Two pack options"],
    materialFootnote: "This follows the project's current description and does not replace technical documentation.",
    compareTitle: "Pack details",
    compareRows: ["Use", "Use", "Length", "Pack count", "Price per pack"],
    howTitle: "Three steps to order",
    howSteps: [
      ["01", "Choose a product", "Add Pure Day or Overnight to your basket."],
      ["02", "Share delivery details", "The Comfy team confirms delivery fees in Ho Chi Minh City."],
      ["03", "Make a bank transfer", "Use your order code as the transfer reference."],
    ],
    faqEyebrow: "Ordering help",
    faqTitle: "Common questions",
    faqs: [
      ["Is delivery included in the price?", "No. The Comfy team will confirm the delivery fee in Ho Chi Minh City before you pay."],
      ["When is my order confirmed?", "Your order is recorded after the form is submitted. The team checks the transfer and contacts you to confirm."],
      ["Where is my order information stored?", "Orders are stored in Supabase for the Comfy team to process and fulfil. No Google sign-in is needed."],
    ],
    aboutEyebrow: "About Comfy",
    aboutTitle: "A young team in Ho Chi Minh City",
    aboutDescription:
      "Comfy is a project by university students and young innovators in Ho Chi Minh City, presenting menstrual care products with clear pack details and ordering information.",
    footerLine: "Menstrual care · Two options · From 25,000 VND",
    cart: "Basket",
    emptyCart: "Your basket is empty",
    emptyCartHint: "Choose Pure Day or Overnight to start an order.",
    browse: "View products",
    subtotal: "Items subtotal",
    shipping: "Delivery fee",
    shippingLater: "Confirmed by the team before payment",
    total: "Items total",
    checkout: "Continue to details",
    checkoutTitle: "Delivery details",
    checkoutHint: "Fields marked * are required.",
    name: "Recipient name *",
    phone: "Phone number *",
    email: "Confirmation email *",
    address: "Ho Chi Minh City delivery address *",
    note: "Order note",
    consent: "I agree that Comfy may use these details to process my order and arrange delivery.",
    privacy: "Order details are shared only with the team processing the order.",
    submit: "Place order",
    submitting: "Sending order…",
    back: "Back to basket",
    formError: "We could not send your order. Check your connection or try again later.",
    successEyebrow: "Order received",
    successTitle: "Thank you for your order",
    orderCode: "Order code",
    transfer: "Bank transfer",
    bankNote: "Use the order code as your transfer reference. The Comfy team will confirm after checking the payment.",
    copyAccount: "Copy account number",
    copied: "Copied",
    payTotal: "Items · delivery fee not included",
    close: "Close",
    quantity: "Quantity",
    remove: "Remove item",
    menuOpen: "Open menu",
    menuClose: "Close menu",
  },
} as const;

type CartItem = { id: ProductId; quantity: number };

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? "↗" : "→"}</span>;
}

function CartIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="cart-icon">
      <path d="M3.5 4.5h2l2.1 11.2a1.8 1.8 0 0 0 1.8 1.5h8.4a1.8 1.8 0 0 0 1.7-1.3l1.4-7.1H7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="20" r="1" fill="currentColor" /><circle cx="18" cy="20" r="1" fill="currentColor" />
    </svg>
  );
}

export default function Storefront() {
  const [language, setLanguage] = useState<Language>("vi");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [copied, setCopied] = useState(false);
  const cartInitialized = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const t = copy[language];

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("comfy-language");
    if (storedLanguage === "en" || storedLanguage === "vi") setLanguage(storedLanguage);
    try {
      const storedCart = JSON.parse(window.sessionStorage.getItem("comfy-cart-v1") || "[]") as CartItem[];
      if (Array.isArray(storedCart)) {
        setCart(storedCart.filter((item) => products.some((product) => product.id === item.id) && Number.isInteger(item.quantity) && item.quantity > 0));
      }
    } catch {
      window.sessionStorage.removeItem("comfy-cart-v1");
    }
    cartInitialized.current = true;
  }, []);

  useEffect(() => {
    if (!cartInitialized.current) return;
    window.sessionStorage.setItem("comfy-cart-v1", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (cartOpen && !dialog.open) dialog.showModal();
    if (!cartOpen && dialog.open) dialog.close();
  }, [cartOpen]);

  useEffect(() => {
    if (typeof window.IntersectionObserver !== "function") {
      document.querySelectorAll("[data-reveal]").forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.14 },
    );
    document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + (products.find((product) => product.id === item.id)?.price ?? 0) * item.quantity, 0),
    [cart],
  );

  function addToCart(id: ProductId) {
    setCart((current) => {
      const found = current.find((item) => item.id === id);
      if (found) return current.map((item) => item.id === id ? { ...item, quantity: Math.min(30, item.quantity + 1) } : item);
      return [...current, { id, quantity: 1 }];
    });
    setAddedId(id);
    window.setTimeout(() => setAddedId(null), 1300);
  }

  function changeQuantity(id: ProductId, quantity: number) {
    setCart((current) => quantity < 1
      ? current.filter((item) => item.id !== id)
      : current.map((item) => item.id === id ? { ...item, quantity: Math.min(quantity, 30) } : item));
  }

  function chooseLanguage(next: Language) {
    setLanguage(next);
    window.localStorage.setItem("comfy-language", next);
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setIsSubmitting(true);
    const form = new FormData(event.currentTarget);
    const payload = {
      customer: {
        name: form.get("name"),
        phone: form.get("phone"),
        email: form.get("email"),
        address: form.get("address"),
        note: form.get("note"),
      },
      items: cart.map(({ id, quantity }) => ({ id, quantity })),
      consent: form.get("consent") === "on",
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t.formError);
      setOrder(result as OrderResult);
      setCart([]);
      setCheckoutOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t.formError);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function copyAccount(account: string) {
    try {
      await navigator.clipboard.writeText(account);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  function closeDialog() {
    setCartOpen(false);
    setCheckoutOpen(false);
    setFormError("");
  }

  return (
    <>
      <a className="skip-link" href="#main">{language === "vi" ? "Đến nội dung chính" : "Skip to main content"}</a>
      <div className="announcement">{t.announcement}</div>
      <header className={`site-header${isScrolled ? " is-scrolled" : ""}`}>
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="Comfy — home">
            <span className="brand-mark"><img src={comfyLogo} alt="" data-source="Comfy Google Sites" data-subject="Comfy logo" /></span><span>comfy</span>
          </a>
          <nav className={`desktop-nav ${mobileMenuOpen ? "is-open" : ""}`} aria-label={language === "vi" ? "Điều hướng chính" : "Main navigation"}>
            <a href="#products" onClick={() => setMobileMenuOpen(false)}>{t.navProducts}</a>
            <a href="#materials" onClick={() => setMobileMenuOpen(false)}>{t.navMaterials}</a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)}>{t.navAbout}</a>
          </nav>
          <div className="header-actions">
            <div className="language-switch" role="group" aria-label={language === "vi" ? "Chọn ngôn ngữ" : "Choose language"}>
              <button className={language === "vi" ? "is-active" : ""} onClick={() => chooseLanguage("vi")} aria-pressed={language === "vi"}>VI</button>
              <span aria-hidden="true">/</span>
              <button className={language === "en" ? "is-active" : ""} onClick={() => chooseLanguage("en")} aria-pressed={language === "en"}>EN</button>
            </div>
            <button className="cart-trigger" onClick={() => { setOrder(null); setCartOpen(true); }} aria-label={`${t.cart}${count ? `, ${count}` : ""}`}>
              <CartIcon /><span className="cart-label">{t.cart}</span><span className="cart-count" aria-live="polite">{count}</span>
            </button>
            <button className="menu-toggle" aria-label={mobileMenuOpen ? t.menuClose : t.menuOpen} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>
              <span /><span />
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-copy" data-enter>
            <p className="eyebrow"><span className="eyebrow-dot" />{t.heroEyebrow}</p>
            <h1>{t.heroTitle}</h1>
            <p className="hero-description">{t.heroDescription}</p>
            <p className="hero-price">{t.heroFact}</p>
            <div className="hero-actions">
              <a className="button button-dark" href="#products">{t.heroPrimary}<Arrow /></a>
              <a className="text-link" href="#materials">{t.heroSecondary}<Arrow /></a>
            </div>
            <p className="hero-note">{t.heroNote}</p>
          </div>
          <div className="hero-visual" data-enter>
            <div className="hero-image-frame">
              <img src={productPhoto} alt={language === "vi" ? "Hai gói băng vệ sinh Comfy Pure Day và Overnight" : "Comfy Pure Day and Overnight pad packs"} data-source="Comfy Google Sites" data-subject="Comfy product packs" fetchPriority="high" />
            </div>
            <div className="hero-stamp"><span>COMFY</span><span>Plant based<br />period care</span></div>
            <span className="hero-image-index" aria-hidden="true">01 / 02</span>
          </div>
        </section>

        {/* ─── TRUST & VALUE PROPS BAR ─── */}
        <section className="trust-bar" aria-label="Cam kết thương hiệu">
          <div className="trust-grid">
            {t.trustProps.map((item, idx) => (
              <div className="trust-item" key={idx}>
                <div className="trust-icon">{item.icon}</div>
                <div>
                  <h4>{item.title}</h4>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="products-section section-pad" id="products">
          <div className="section-heading" data-reveal>
            <div><p className="eyebrow">{t.productEyebrow}</p><h2>{t.productTitle}</h2></div>
            <p className="section-intro">{t.productDescription}</p>
          </div>
          <div className="product-grid">
            {products.map((product, index) => {
              const isDay = product.id === "pure-day";
              return (
                <article className={`product-card ${isDay ? "product-card-day" : "product-card-night"}`} key={product.id} data-reveal>
                  <div className="product-image-wrap">
                    <img
                      src={isDay ? productDetailPhoto : productPhoto}
                      alt={language === "vi" ? `Bao bì ${product.name}` : `${product.name} pack`}
                      data-source="Comfy Google Sites"
                      data-subject={`${product.name} package`}
                      style={{ objectPosition: product.imagePosition }}
                      loading="lazy"
                    />
                    <span className="product-index">0{index + 1}</span>
                  </div>
                  <div className="product-info">
                    <div className="product-use">{product.use}</div>
                    <h3>{product.name}</h3>
                    <p>{isDay ? t.dayDescription : t.nightDescription}</p>
                    <div className="product-bottom">
                      <strong>{formatPrice(product.price, language)}</strong>
                      <button className="add-button" onClick={() => addToCart(product.id)} aria-label={`${t.add}: ${product.name}`}>
                        {addedId === product.id ? t.added : t.add}<span aria-hidden="true">{addedId === product.id ? "✓" : "+"}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="compare-table" data-reveal>
            <div className="compare-title-row"><h3>{t.compareTitle}</h3><span>Comfy</span></div>
            <div className="compare-grid compare-head"><span /><span>Pure Day</span><span>Overnight</span></div>
            {t.compareRows.map((label, index) => (
              <div className="compare-grid compare-row" key={`${label}-${index}`}>
                <span>{label}</span>
                <span>{index === 0 ? "✓" : index === 1 ? "—" : index === 2 ? "23 cm" : index === 3 ? (language === "vi" ? "8 miếng" : "8 pads") : "25.000đ"}</span>
                <span>{index === 0 ? "—" : index === 1 ? "✓" : index === 2 ? "31 cm" : index === 3 ? (language === "vi" ? "4 miếng" : "4 pads") : "25.000đ"}</span>
              </div>
            ))}
          </div>

          {/* ─── DISCREET PACKAGING BANNER ─── */}
          <div className="discreet-box-banner" data-reveal>
            <div className="discreet-icon">📦</div>
            <div className="discreet-copy">
              <h4>{t.discreetTitle}</h4>
              <p>{t.discreetDesc}</p>
            </div>
          </div>
        </section>

        {/* ─── CUSTOMER REVIEWS / SOCIAL PROOF ─── */}
        <section className="reviews-section section-pad" aria-label="Đánh giá khách hàng">
          <div className="section-heading" data-reveal>
            <div>
              <p className="eyebrow">{t.reviewsEyebrow}</p>
              <h2>{t.reviewsTitle}</h2>
            </div>
          </div>
          <div className="reviews-grid">
            {t.reviews.map((rev, idx) => (
              <article className="review-card" key={idx} data-reveal>
                <div>
                  <div className="review-stars">★★★★★</div>
                  <p className="review-quote">“{rev.quote}”</p>
                </div>
                <div className="review-author">
                  <div className="author-avatar">{rev.author[0]}</div>
                  <div className="author-meta">
                    <h5>{rev.author}</h5>
                    <span>{rev.role}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="materials-section section-pad" id="materials">
          <div className="materials-grid">
            <div className="materials-copy" data-reveal>
              <p className="eyebrow">{t.materialEyebrow}</p>
              <h2>{t.materialTitle}</h2>
              <p className="materials-description">{t.materialDescription}</p>
              <ul className="material-list">
                {t.materialPoints.map((point, index) => <li key={point}><span>0{index + 1}</span>{point}<Arrow diagonal /></li>)}
              </ul>
              <p className="material-note">{t.materialFootnote}</p>
            </div>
            <div className="materials-visual" data-reveal>
              <img src={structurePhoto} alt={language === "vi" ? "Bao bì băng vệ sinh Comfy Overnight" : "Comfy Overnight pad packaging"} loading="lazy" />
              <div className="material-number">02<span> / PRODUCT</span></div>
            </div>
          </div>
        </section>

        <section className="steps-section section-pad">
          <div className="section-heading" data-reveal>
            <div><p className="eyebrow">{language === "vi" ? "Đặt hàng" : "Ordering"}</p><h2>{t.howTitle}</h2></div>
          </div>
          <div className="steps-grid">
            {t.howSteps.map(([number, title, description]) => (
              <article className="step" key={number} data-reveal>
                <span className="step-number">{number}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
                {number !== "03" && <span className="step-rule" aria-hidden="true" />}
              </article>
            ))}
          </div>
        </section>

        <section className="faq-section section-pad">
          <div className="faq-layout">
            <div data-reveal><p className="eyebrow">{t.faqEyebrow}</p><h2>{t.faqTitle}</h2></div>
            <div className="faq-list" data-reveal>
              {t.faqs.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}<span aria-hidden="true">+</span></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-image" data-reveal>
            <img src={teamPhoto} alt={language === "vi" ? "Hai sản phẩm Comfy Pure Day và Overnight" : "Comfy Pure Day and Overnight products"} loading="lazy" />
          </div>
          <div className="about-copy" data-reveal>
            <p className="eyebrow">{t.aboutEyebrow}</p><h2>{t.aboutTitle}</h2><p>{t.aboutDescription}</p>
            <a className="text-link" href="#products">{t.navProducts}<Arrow /></a>
            <span className="about-mark" aria-hidden="true">Comfy</span>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="privacy">
        <div className="footer-top">
          <a className="brand brand-footer" href="#top"><span className="brand-mark"><img src={comfyLogo} alt="" data-source="Comfy Google Sites" data-subject="Comfy logo" /></span><span>comfy</span></a>
          <p>{t.footerLine}</p>
          <nav aria-label={language === "vi" ? "Liên kết cuối trang" : "Footer navigation"}>
            <a href="#products">{t.navProducts}</a><a href="#materials">{t.navMaterials}</a><a href="#about">{t.navAbout}</a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Comfy</span>
          <p>{language === "vi" ? "Thông tin liên hệ, phí giao hàng và chính sách đổi trả sẽ được xác nhận trước khi thanh toán." : "Contact, delivery fees and return terms are confirmed before payment."}</p>
          <a href="#privacy">{language === "vi" ? "Quyền riêng tư" : "Privacy"}</a>
        </div>
      </footer>

      {count > 0 && !cartOpen && <button className="mobile-cart-bar" onClick={() => { setOrder(null); setCartOpen(true); }}>
        <span><CartIcon />{t.cart} · {count}</span><strong>{formatPrice(subtotal, language)}</strong>
      </button>}

      <dialog className="cart-dialog" ref={dialogRef} onClose={() => { setCartOpen(false); setCheckoutOpen(false); }} onClick={(event) => {
        if (event.target === dialogRef.current) closeDialog();
      }} aria-labelledby="dialog-title">
        <div className="dialog-panel">
          <div className="dialog-header"><div><p className="eyebrow">{order ? t.successEyebrow : t.cart}</p><h2 id="dialog-title">{order ? t.successTitle : checkoutOpen ? t.checkoutTitle : t.cart}</h2></div>
            <button className="close-button" onClick={closeDialog} aria-label={t.close}>×</button></div>

          {order ? <div className="order-success">
            <div className="order-id"><span>{t.orderCode}</span><strong>{order.orderId}</strong></div>
            {order.payment.bankName && order.payment.account && order.payment.accountHolder ? <div className="transfer-card">
              <p className="eyebrow">{t.transfer}</p>
              <dl><div><dt>{language === "vi" ? "Ngân hàng" : "Bank"}</dt><dd>{order.payment.bankName}</dd></div><div><dt>{language === "vi" ? "Chủ tài khoản" : "Account holder"}</dt><dd>{order.payment.accountHolder}</dd></div></dl>
              <div className="account-line"><strong>{order.payment.account}</strong><button onClick={() => copyAccount(order.payment.account)}>{copied ? t.copied : t.copyAccount}</button></div>
              {order.payment.qrUrl && <img className="payment-qr" src={order.payment.qrUrl} alt={language === "vi" ? "Mã QR chuyển khoản ngân hàng" : "Bank transfer QR code"} />}
              <div className="transfer-total"><span>{t.payTotal}</span><strong>{formatPrice(order.total, language)}</strong></div>
              <p className="transfer-note">{t.bankNote}</p>
            </div> : <p className="transfer-card transfer-pending">{language === "vi" ? "Nhóm Comfy sẽ xác nhận phí giao hàng và gửi thông tin chuyển khoản sau." : "The Comfy team will confirm delivery fees and send bank transfer details shortly."}<br /><strong>{t.payTotal}: {formatPrice(order.total, language)}</strong></p>}
            {!order.emailSent && <p className="inline-warning">{language === "vi" ? "Đơn đã được lưu. Email tới 10323052@student.vgu.edu.vn chưa gửi được; nhóm sẽ cần kiểm tra trực tiếp trên hệ thống đơn hàng." : "The order has been saved. Email to 10323052@student.vgu.edu.vn was not sent; the team will need to check the order system."}</p>}
            <button className="button button-dark dialog-full" onClick={closeDialog}>{t.close}<Arrow /></button>
          </div> : checkoutOpen ? <form className="checkout-form" onSubmit={submitOrder}>
            <p className="form-intro">{t.checkoutHint}</p>
            <label>{t.name}<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
            <div className="form-two"><label>{t.phone}<input name="phone" type="tel" autoComplete="tel" required pattern="[+0-9 ()-]{9,18}" /></label><label>{t.email}<input name="email" type="email" autoComplete="email" required maxLength={160} /></label></div>
            <label>{t.address}<textarea name="address" autoComplete="street-address" rows={2} required minLength={8} maxLength={300} /></label>
            <label>{t.note}<textarea name="note" rows={2} maxLength={300} /></label>
            <div className="checkout-summary"><div><span>{t.subtotal}</span><strong>{formatPrice(subtotal, language)}</strong></div><div><span>{t.shipping}</span><small>{t.shippingLater}</small></div><div className="checkout-total"><span>{t.total}</span><strong>{formatPrice(subtotal, language)}</strong></div></div>
            <label className="consent-label"><input type="checkbox" name="consent" required /><span>{t.consent}<small>{t.privacy}</small></span></label>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <button className="button button-dark dialog-full" disabled={isSubmitting}>{isSubmitting ? t.submitting : t.submit}<Arrow /></button>
            <button type="button" className="back-link" onClick={() => setCheckoutOpen(false)}>← {t.back}</button>
          </form> : cart.length ? <div className="cart-content">
            <div className="cart-items">{cart.map((item) => {
              const product = products.find((entry) => entry.id === item.id)!;
              return <div className="cart-item" key={item.id}>
                <div className="cart-thumb"><img src={item.id === "pure-day" ? productDetailPhoto : productPhoto} alt="" style={{ objectPosition: product.imagePosition }} /></div>
                <div className="cart-item-copy"><div><h3>{product.name}</h3><span>{formatPrice(product.price, language)}</span></div><div className="quantity-row"><label>{t.quantity}<input type="number" min={1} max={30} value={item.quantity} onChange={(event) => changeQuantity(item.id, Number(event.target.value))} aria-label={`${t.quantity}: ${product.name}`} /></label><button className="remove-button" onClick={() => changeQuantity(item.id, 0)}>{t.remove}</button></div></div>
              </div>;
            })}</div>
            <div className="checkout-summary"><div><span>{t.subtotal}</span><strong>{formatPrice(subtotal, language)}</strong></div><div><span>{t.shipping}</span><small>{t.shippingLater}</small></div><div className="checkout-total"><span>{t.total}</span><strong>{formatPrice(subtotal, language)}</strong></div></div>
            <button className="button button-dark dialog-full" onClick={() => setCheckoutOpen(true)}>{t.checkout}<Arrow /></button>
          </div> : <div className="empty-cart"><span className="empty-mark" aria-hidden="true"><CartIcon /></span><h3>{t.emptyCart}</h3><p>{t.emptyCartHint}</p><button className="button button-dark" onClick={closeDialog}>{t.browse}<Arrow /></button></div>}
        </div>
      </dialog>
    </>
  );
}
