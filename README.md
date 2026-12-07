# JOY Car Rental — Luxury Car Rental & VIP Chauffeur PWA

**"YOUR JOURNEY. OUR CARS"**

A production-ready, mobile-first Next.js (App Router) + Tailwind CSS + Cloud Firestore Progressive Web App (PWA) for **JOY Car Rental** in Egypt, built for European & Arab tourists and partner rental offices.

## Key Features

- **Dark-Luxury Design System**: Deep Black (`#1D1D1B`), Charcoal (`#434343`), Vibrant Gold (`#FFBD00`), Pure White (`#FFFFFF`) with official JOY Car Rental branding and installable PWA manifest & icons.
- **6-Language i18n with Crisp Inline SVG Flags**: English, العربية (automatic full RTL `dir="rtl"`), Français, Deutsch, Italiano, and Русский.
- **2 Public Tabs**:
  - **Overview**: Hero section, service pillars (Airport Transfers, Sightseeing, Executive Business, VIP Chauffeur), and filterable Curated Visual Gallery (`Events & Conferences`, `VIP & Celebrity Transport`, `Fleet Portraits`) backed by Firestore `gallery_items`.
  - **Catalogue**: Responsive fleet grid backed by Firestore `cars` (with 6 seeded luxury vehicles and zero prices/rates displayed), opening a **Vehicle Detail View** with an interactive **3D (`.glb` via `@google/model-viewer`) / 360° Drag-to-Spin Viewer** and full specs.
- **Reservation Inquiry Modal + Telegram Bot API**: Pre-filled vehicle card, international country code selector, interactive calendar date-range picker (disabling past dates), Firestore persistence (`reservations` collection with `status: "new"` and `serverTimestamp()`), and instant Telegram notification via `/api/reserve` with a direct one-click WhatsApp link (`https://wa.me/<cleaned_phone>`).
- **Hidden Admin Portal (`/joy-portal`)**:
  - No Firebase Auth, no Firebase Storage, no public login links.
  - **Hidden PWA Gesture**: Tap the header logo **5 times within 2 seconds** to open `/joy-portal`.
  - Protected by password-only gate (`/api/admin-auth`) using an HMAC-signed `httpOnly` cookie against `ADMIN_PASSWORD`.
  - **3 Management Tabs**: Real-time **Reservations** (`onSnapshot`, filter & inline status updates, one-tap WhatsApp/Call), **Fleet Management** (CRUD, visibility toggle, photo & `.glb` uploads via `/api/upload` → Vercel Blob), and **Overview Gallery** (photo uploads via Vercel Blob, categorization, captions, delete).

## Environment Variables (`.env.local` / Vercel)

Copy `.env.example` to `.env.local` (for local development) or add these keys in **Vercel Project Settings → Environment Variables**:

```env
# Firebase Web SDK (Firestore ONLY — no Auth, no Storage)
NEXT_PUBLIC_FIREBASE_API_KEY="your-firebase-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="000000000000"
NEXT_PUBLIC_FIREBASE_APP_ID="1:000000000000:web:xxxxxxxxxxxx"

# Vercel Blob Storage (Admin image & .glb uploads)
BLOB_READ_WRITE_TOKEN="vercel_blob_rw_xxxxxxxxxxxxxxxxxxxx"

# Telegram Bot API (Instant reservation notifications)
TELEGRAM_BOT_TOKEN="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
TELEGRAM_CHAT_ID="-1001234567890"

# Hidden /joy-portal Password Gate
ADMIN_PASSWORD="your-strong-admin-password"
```

## Firestore Security Rules

Paste the contents of [`firestore.rules`](./firestore.rules) directly into **Firebase Console → Firestore Database → Rules** and click **Publish**.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the public site, or tap the logo 5 times rapidly (or visit `/joy-portal`) for the admin dashboard.
