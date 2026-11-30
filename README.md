# Comfy Store

Responsive Vietnamese–English Comfy storefront with a pre-rendered product film slot, synchronized to desktop scrolling with GSAP. Orders are stored in Supabase Postgres. When SMTP is configured, new order notifications are sent to `10323052@student.vgu.edu.vn`; the Comfy team verifies payment manually.

## Run locally

1. Use Node.js 22 or later.
2. From this folder, run `npm install`.
3. Create a Supabase project. In its SQL editor, run [`supabase/migrations/20261128000000_create_comfy_orders.sql`](supabase/migrations/20261128000000_create_comfy_orders.sql).
4. Copy `.env.example` to `.env.local`, then fill in `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Fill the SMTP fields if email notifications are needed.
5. Khởi chạy ứng dụng:
   - **Chế độ phát triển (Development):**
     ```bash
     npm run dev
     ```
     Sau đó mở trình duyệt tại: `http://localhost:3000`
   - **Chế độ tối ưu hóa cho Production:**
     ```bash
     npm run build
     npm run start
     ```

Without Supabase credentials and the migration, checkout returns a setup error and does not report an order as received. No customer details are written to the local filesystem. If email is unavailable, a successfully saved order remains in Supabase and the confirmation page shows that its email notification was not sent.

## Product film

The product story uses a Canvas sequence of 60 Blender-rendered WebP frames under `public/frames/`. The scene is an exterior silhouette concept from the supplied reference, not an official construction diagram. See [`PRODUCT_FILM_RENDER_BRIEF.md`](PRODUCT_FILM_RENDER_BRIEF.md) for storyboard and disclosure details. On Windows, download and extract the Blender 4.5 LTS portable ZIP from [blender.org](https://www.blender.org/download/lts/) to `.tools/blender-4.5.17-windows-x64/`, then run `scripts/render_blender_pad.bat` to regenerate the frames. To use another Blender location, set `COMFY_BLENDER_EXE` before launching the batch file.

## Business Brief & Value Chain

Chi tiết về mô hình kinh doanh, phân tích chuỗi giá trị (Porter's Value Chain), sứ mệnh và định vị sản phẩm của Comfy được trình bày chi tiết tại:
👉 [`VALUE_CHAIN_AND_BUSINESS_BRIEF.md`](VALUE_CHAIN_AND_BUSINESS_BRIEF.md)

## Order data and access

- `comfy_orders` stores customer contact/delivery details, status, and subtotal. `comfy_order_items` stores the product lines. A database function creates both atomically.
- Row Level Security is enabled. Browser roles have no access to order tables or the creation function. The secret key is used only in the server API route and must never be exposed in browser code or committed to Git.
- No admin page is included. The team can review and update orders in the authenticated Supabase dashboard.
- SMTP notifications go to `10323052@student.vgu.edu.vn`. The customer details in the email are needed to fulfill and support the order.
- Fees are not included in the displayed product total; Comfy confirms delivery fees before payment.

## Vercel setup (later)

The repository remote is intentionally left unchanged and no deployment has been performed. After the project is pushed to its real GitHub repository, import it into Vercel and add `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, SMTP values, and the bank transfer values as environment variables. Do not put `.env.local` or secrets in the repository. Run a non-customer test order after setup and confirm that it appears in Supabase and the notification reaches the group inbox before sharing the public URL.
