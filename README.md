# Comfy Store

Responsive, bilingual storefront for Comfy. Submitted orders are stored locally in `data/orders.json`. When SMTP is configured, the app emails each new order to `10323052@student.vgu.edu.vn`. Payment is confirmed manually by the team.

## Run locally

1. Install Node.js 22 or later.
2. In a terminal, change directory to `comfy-store` and run `npm install`.
3. Copy `.env.example` to `.env.local` and fill the SMTP sender fields if order emails are needed.
4. Run `npm run dev`, then open `http://localhost:3000`.
5. The first successful order creates `data/orders.json` automatically. Keep this file private and back it up securely.

## Local order storage and notifications

- Orders are saved on the machine running Next.js in `data/orders.json`; no Google Sheets integration is used.
- To send notifications, configure `SMTP_USER` and `SMTP_PASSWORD` with a Gmail account and a Gmail App Password. Notifications always go to `10323052@student.vgu.edu.vn`.
- Set `NEXT_PUBLIC_BANK_NAME`, `NEXT_PUBLIC_BANK_ACCOUNT`, and `NEXT_PUBLIC_BANK_ACCOUNT_HOLDER` for transfer instructions. An optional public QR image can be set with `NEXT_PUBLIC_PAYMENT_QR_URL`.
- The API validates product IDs, quantities, contact fields and privacy consent, and calculates prices on the server. Shipping is confirmed by the team before payment; shipping fees are not included in the displayed product total.
- Local file storage is suitable only while the app runs on this machine. Serverless hosting such as Vercel does not provide durable local storage; use a persistent database or mounted volume before deploying there.

Never commit `.env.local` or publish SMTP credentials. The order file contains customers' names, phone numbers, emails and delivery addresses.
