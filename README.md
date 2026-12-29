# Lilly — AI Mental Health Companion

A full-stack web application providing empathetic AI chat support, private journaling, and mood tracking for emotional wellness.

![Next.js](https://img.shields.io/badge/Next.js-15.3-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38B2AC?logo=tailwind-css)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-13AA52?logo=mongodb)

**Live Demo**: [https://lillychat.online](https://lillychat.online)

## 🌸 Features

- **Warm Chat Support**: AI-powered conversations designed to feel like talking to a caring friend
- **Private Journaling**: Capture thoughts, track personal growth, and reflect safely
- **Mood Tracking**: Log your emotional state after each chat and visualize patterns with an interactive calendar
- **User Authentication**: Secure JWT-based login and signup with nickname personalization
- **Privacy-First**: All conversations and journal entries are stored privately per user

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15.3 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom animations
- **Components**: React with shadcn/ui components
- **Markdown**: react-markdown for rich text rendering

### Backend
- **Runtime**: Node.js
- **API**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **AI**: OpenAI API integration

### DevTools
- **Linting**: ESLint
- **Package Manager**: npm
- **Build Tool**: Turbopack

## 📋 Prerequisites

- Node.js 18+
- MongoDB instance (local or Atlas)
- OpenAI API key
- npm or yarn

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/bikkubs97/lilly-chat.git
cd lilly-chat
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory:

```bash
# Database
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/lilly-chat

# Authentication
JWT_SECRET=your_super_secret_jwt_key_here

# AI
OPENAI_API_KEY=sk-your-openai-api-key

# Public app URL used in password reset emails and Stripe redirects
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Gmail SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-gmail-address@gmail.com
SMTP_PASS=your-16-character-google-app-password
SMTP_FROM=your-gmail-address@gmail.com

# Stripe Checkout donations
# Use sk_test_... while this is a test payment page. Swap to sk_live_... for live payments.
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
```

For Gmail SMTP, use a Google App Password for `SMTP_PASS`. A normal Google
account password will not work.

For production, set `NEXT_PUBLIC_APP_URL` to `https://lillychat.online` in the
hosting provider's environment settings. Keep all secrets server-side and use a
strong, private `JWT_SECRET`; changing it invalidates existing login sessions.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production

```bash
npm run build
npm run start
```

### 6. Migrate Older Journal Entries

New entries are stored in the `journals` collection. Older entries inside user
documents still work, and can be moved when convenient:

```bash
npm run migrate:journals                      # report only
npm run migrate:journals -- --apply           # copy entries, keep the originals
npm run migrate:journals -- --remove-legacy   # delete originals that have a matching copy
```

Back up the database before using `--remove-legacy`.

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout with SEO metadata
│   ├── page.tsx                # Homepage
│   ├── not-found.tsx           # 404 page
│   ├── globals.css             # Global styles
│   ├── chat/                   # Chat page
│   ├── journal/                # Journal page
│   ├── moodboard/              # Moodboard calendar page
│   ├── login/                  # Login page
│   ├── signup/                 # Signup page
│   ├── api/                    # API routes
│   │   ├── chat/               # Chat API endpoint
│   │   ├── journal/            # Journal CRUD endpoint
│   │   ├── moodboard/          # Moodboard API endpoint
│   │   ├── login/              # Login endpoint
│   │   └── signup/             # Signup endpoint
│   └── _partials/              # Shared components
│       ├── header.tsx          # Navigation bar
│       └── footer.tsx          # Footer with links
├── components/ui/              # shadcn/ui components
├── lib/
│   ├── mongodb.ts              # MongoDB connection
│   ├── auth.ts                 # JWT authentication helpers
│   └── utils.ts                # Utility functions
└── models/
    ├── user.ts                 # User Mongoose schema
    ├── journal.ts              # Journal entry schema
    ├── rate-limit.ts           # Shared rate limit counters
    └── mood.ts                 # Mood log schema
```

## 🔑 Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/signup` | Create a new user account |
| POST | `/api/login` | Authenticate and set the session cookie |
| GET | `/api/session` | Check the current login session |
| DELETE | `/api/session` | Log out and clear the session cookie |
| POST | `/api/forgot-password` | Email a password reset link |
| POST | `/api/reset-password` | Set a new password using reset token |
| POST | `/api/support/create-checkout-session` | Create Stripe Checkout session for test donations |
| POST | `/api/chat` | Send message to AI (requires auth) |
| GET | `/api/journal` | Fetch user's journal entries |
| POST | `/api/journal` | Create new journal entry |
| GET | `/api/moodboard` | Fetch user's mood entries |
| POST | `/api/moodboard` | Create mood entry with AI analysis |

## 🎨 Design Highlights

- **Dark Theme**: Slate-950 and violet-950 gradient with purple/fuchsia accents
- **Glassmorphism**: Translucent panels with backdrop blur for depth
- **Smooth Animations**: Rounded corners, hover scales, and typing animations
- **Responsive**: Mobile-first design with seamless tablet/desktop experience
- **Accessibility**: ARIA labels, semantic HTML, focus states

## 🔐 Security

- Passwords hashed with bcrypt
- Login creates a JWT with a seven-day expiry, stored in the HTTP-only `lilly_session` cookie
- The cookie uses `SameSite=Lax` and is marked `Secure` in production
- There is no refresh-token endpoint or automatic session renewal; after the JWT expires, the user must log in again
- Logging out clears the cookie; rotating `JWT_SECRET` invalidates all existing JWT sessions
- HTTPS-ready deployment
- MongoDB connection pooling
- Environment variables for secrets

## 📊 Mood Tracking Algorithm

The moodboard analyzes chat messages using OpenAI's API to detect emotional tone and categorize into:

- 🔴 Crisis/Extreme (Red)
- 🔵 Depressed (Blue)
- ⚪ Neutral/Calm (Gray)
- 🟢 Happy/Content (Emerald)

Moods are visualized on an interactive calendar with color-coded badges.

## ⚖️ Disclaimer

**Lilly is not a substitute for professional mental health care.** If you are experiencing a crisis or have suicidal thoughts, please contact:

- **National Suicide Prevention Lifeline**: 1-800-273-8255
- **Crisis Text Line**: Text HOME to 741741
- **International Association for Suicide Prevention**: https://www.iasp.info/resources/Crisis_Centres/

## 📝 License

This project is licensed under the MIT License — see the LICENSE file for details.

## 👤 Author

**Bikku BS**

- GitHub: [@bikkubs97](https://github.com/bikkubs97)
- Email: bikku4444@gmail.com

---

Built with ❤️ for emotional wellness.
