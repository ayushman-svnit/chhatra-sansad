# छात्र संसद — Chhatra Sansad 2026

Official website for **Chhatra Sansad 2026**, a youth parliamentary simulation event organized by **Think India, SVNIT Surat**.

---

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + Framer Motion
- **Database**: Firebase Firestore
- **Auth**: Firebase Authentication
- **Image Uploads**: Cloudinary
- **Fonts**: Cinzel, Raleway, Noto Sans Devanagari

---

## Features

### Public Pages
- Home page with countdown timer, committees, speakers, schedule
- Leaderboard with per-committee rankings
- Announcements feed
- Gallery with lightbox
- Knowledge Quiz (3 sets, 10 questions each)
- Speakers page

### Delegate Portal
- Login with activation flow (first-time password setup)
- Dashboard with committee info, agenda, announcements
- Profile page with rank and score
- Digital ID Card (downloadable as PNG)

### Admin Features
- Secure admin login via server-side API route
- Manage Delegates (CRUD + photo upload)
- Update Scores
- Manage Committees & Agendas
- Manage Speakers
- Post Announcements
- Upload Gallery Photos

---

## Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/your-username/chhatra-sansad.git
cd chhatra-sansad
npm install
```

### 2. Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

Required variables:

```env
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Cloudinary (unsigned upload preset)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=

# Admin credentials (server-side only)
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_NAME=Admin
```

### 3. Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Firestore** and **Authentication** (Email/Password)
3. Copy your config values into `.env.local`
4. Publish Firestore rules from `firestore.rules`

### 4. Cloudinary Setup

1. Create an account at [cloudinary.com](https://cloudinary.com)
2. Create an **unsigned upload preset**
3. Add your cloud name and preset name to `.env.local`

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Firestore Collections

| Collection | Purpose |
|---|---|
| `delegates` | Delegate profiles, scores, login info |
| `committees` | Committee names, agendas, descriptions |
| `speakers` | Speaker profiles and photos |
| `announcements` | Event announcements |
| `gallery` | Uploaded event photos |

---

## Admin Access

Admin login is at `/admin/login`. Credentials are set via `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables — never hardcoded.

---

## Deployment

Deploy to [Vercel](https://vercel.com) with one click. Add all environment variables in the Vercel project settings under **Settings → Environment Variables**.

---

## License

MIT
