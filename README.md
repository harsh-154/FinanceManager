# 💰 FinManager

**A full-stack AI-powered personal finance and expense-splitting app** built with Next.js 16, Prisma, PostgreSQL, and the NVIDIA NIM API.

Track income & expenses, split bills with friends Splitwise-style, and scan receipts with AI — all in one beautiful dashboard.

---

## ✨ Features

### 📊 Personal Finance
- **Income & Expense Tracking** — Log and categorize transactions in real time
- **Bill Management** — Track upcoming and recurring bills with due dates
- **Dashboard Overview** — Visual summary of your financial health at a glance

### 👥 Splitwise-style Group Expenses
- **Create Groups** — Organize friends, roommates, or travel buddies
- **Split Bills** — Equal or exact split methods for shared expenses
- **Balance Calculation** — Automatic "who owes whom" calculations
- **Record Payments** — Settle debts and keep track of reimbursements

### 🤖 AI-Powered Bill Scanner
- **Receipt Scanning** — Upload a photo of any receipt or bill
- **Automatic Extraction** — AI reads vendor, items, quantities, prices, tax, and total
- **One-Click Save** — Save scanned results directly as income or expense entries
- Powered by **NVIDIA NIM API** (Meta Llama 3.2 Vision)

### 🔐 Authentication
- **Google OAuth** — One-click sign-in with Google
- **Email/Password** — Traditional credentials-based registration & login
- Powered by **Auth.js (NextAuth v5)** with JWT sessions

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16 (App Router, Server Actions, Turbopack) |
| **Language** | TypeScript |
| **Database** | PostgreSQL + Prisma ORM |
| **Auth** | Auth.js v5 (NextAuth) with Google OAuth & Credentials |
| **AI/Vision** | NVIDIA NIM API (Llama 3.2 11B Vision) |
| **Styling** | Tailwind CSS v4 |
| **Animations** | Framer Motion |
| **Validation** | Zod |
| **Icons** | Lucide React, React Icons, Material Icons |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database
- NVIDIA NIM API key ([get one free](https://build.nvidia.com/))
- Google OAuth credentials ([console](https://console.cloud.google.com/))

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/FinManager.git
cd FinManager

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL, API keys, etc.

# Set up the database
npx prisma migrate dev

# Start the development server
npm run dev
```

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/finmanager"

# Auth.js v5
AUTH_SECRET="your-secret-key"
AUTH_URL="http://localhost:3000"
AUTH_TRUST_HOST=true

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# NVIDIA NIM API (Bill Scanner)
NVIDIA_API_KEY="nvapi-your-nvidia-api-key"
```

---

## 📁 Project Structure

```
src/
├── actions/          # Server actions (splitwise, bill-scanner, finance)
├── app/
│   ├── (auth)/       # Login & Register pages
│   ├── (dashboard)/  # Authenticated app pages
│   │   ├── bill-scanner/
│   │   ├── dashboard/
│   │   ├── group/
│   │   ├── personal-finance/
│   │   └── profile/
│   └── api/auth/     # NextAuth API route
├── components/       # Reusable UI components
├── lib/              # Auth config, Prisma client, validators, utilities
└── types/            # TypeScript type definitions
```

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
