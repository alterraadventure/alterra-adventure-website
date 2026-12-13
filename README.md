# ALTERRA ADVENTURE — Website & Owner Dashboard

Starter project for a mobile-first private mountain trip website.

## Included
- Public landing page and East Java destination request list.
- Private trip booking request form.
- Supabase database integration for booking submissions.
- Owner email/password login.
- Owner-only booking dashboard, booking/payment status updates, and expense log.
- Basic revenue-minus-recorded-expenses summary.
- Editable vector brand logo in `public/alterra-logo.svg`.

## Important before going live
This is an initial MVP, not a complete booking/payment platform.
- Booking requests are not automatically confirmed.
- Price must be reviewed and set by the owner.
- Payment is marked paid only after checking the money received.
- No online payment gateway, automatic WhatsApp notifications, file upload, or public booking-status lookup is implemented yet.
- Health notes are sensitive personal data. Limit who can access them, collect only what is necessary, and publish a privacy notice before launch.
- Verify every destination's current route status, permits, quota, transport access, and local operator rules before offering it. Destination names are inquiry options, not confirmed available products.
- Motorcycle pickup/drop-off must comply with vehicle capacity, licensing, safety, and agreed service area.

## 1. Run locally
Install Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## 2. Set up Supabase
1. Create a project at https://supabase.com.
2. Open SQL Editor.
3. In `supabase/schema.sql`, replace `OWNER_EMAIL_CHANGE_ME` with the exact email you will use for the owner login.
4. Run the SQL.
5. In Supabase Authentication, create the owner user using that same email and a strong password. Confirm the email if required.
6. In Project Settings > API, copy the Project URL and anon/publishable key.
7. Put them in `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
VITE_ADMIN_WHATSAPP=628xxxxxxxxxx
```

8. Restart the dev server after changing `.env.local`.

Never use the Supabase `service_role` secret in this frontend project. The public anon key is intended for browser use when Row Level Security is correctly configured.

## 3. Owner access
- Open the site and choose Admin (or append `#admin` to the site URL).
- Sign in with the owner email/password created in Supabase.
- The SQL policy restricts dashboard data to the exact owner email configured in `schema.sql`.
- Do not share the owner password. Add multi-factor authentication in the Supabase account where available.

## 4. Deploy free starter
This project is a Vite static site and can be deployed to Cloudflare Pages:
1. Put the project in a private GitHub repository.
2. In Cloudflare Pages, connect that repository.
3. Build command: `npm run build`
4. Build output directory: `dist`
5. Add environment variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_ADMIN_WHATSAPP` in the Pages project settings.
6. Deploy and test a booking request and owner login.

A free `*.pages.dev` address is assigned by Cloudflare when the project is created. The desired name may already be taken.

## 5. Current database fields
Bookings store contact details, trip request, pickup/drop-off addresses, emergency contact, optional health notes, status, and price.
Expenses store operational cost entries.

## 6. Recommended next development tasks
- Add CAPTCHA/rate limiting to reduce spam booking submissions.
- Add owner-only destination and trip schedule management.
- Add participant-level records rather than free-text participant names.
- Add private payment-proof upload with strict storage policies.
- Add privacy policy, terms, cancellation/refund policy, and consent records.
- Add WhatsApp notification integration after the admin number is confirmed.
- Add a secure public booking lookup using booking code plus phone verification.
- Add CSV export and monthly financial reports.
