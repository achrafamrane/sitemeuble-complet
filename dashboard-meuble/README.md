# Amrane Meuble - Admin Dashboard

Admin dashboard for managing the Amrane Meuble e-commerce platform.

*Built with Next.js 15, React 19, Redux Toolkit, and Tailwind CSS v4*

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/achrafamrane-hotmailfrs-projects/v0-e-commerce-admin-dashboard)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/projects/kOTHi6rrJgq)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or pnpm/npm
- Backend API running on http://localhost:8089 (or configure custom URL)

### Installation

1. **Install dependencies:**

```bash
npm install
# or
pnpm install
```

2. **Configure environment variables:**

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:8089
```

3. **Run the development server:**

```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## 📁 Project Structure

```
dashboard-meuble/
├── app/                    # Next.js app directory
│   ├── dashboard/         # Dashboard pages
│   │   ├── categories/
│   │   ├── products/
│   │   ├── orders/
│   │   ├── packs/
│   │   ├── promotions/
│   │   ├── deliveries/
│   │   ├── contacts/
│   │   ├── campaigns/
│   │   ├── social-media/
│   │   └── settings/
│   ├── login/             # Login page
│   └── layout.tsx
├── components/            # Reusable components
│   ├── ui/               # Shadcn UI components
│   └── ...
├── lib/                  # Library code
│   ├── api/             # API client functions
│   ├── features/        # Redux slices
│   └── store.ts         # Redux store
└── public/              # Static assets
```

## ✨ Features

- 🎨 Modern UI with Tailwind CSS v4
- 🌓 Dark/Light theme support
- 📊 Product, category, and pack management
- 🛒 Order management
- 🚚 Delivery tracking
- 💰 Promotion management
- 📧 Contact management
- 🎯 Campaign management
- ⚙️ Settings configuration

## 🔧 Tech Stack

- **Framework:** Next.js 15 (App Router)
- **UI:** React 19, Shadcn UI, Radix UI
- **Styling:** Tailwind CSS v4
- **State Management:** Redux Toolkit
- **Forms:** React Hook Form + Zod
- **Charts:** Recharts
- **Icons:** Lucide React

## 🌐 Deployment

Your project is live at:

**[https://vercel.com/achrafamrane-hotmailfrs-projects/v0-e-commerce-admin-dashboard](https://vercel.com/achrafamrane-hotmailfrs-projects/v0-e-commerce-admin-dashboard)**

## 🛠️ Continue Building

Build and modify on [v0.app](https://v0.app/chat/projects/kOTHi6rrJgq)

## 📝 Notes

- Make sure the backend API is running before starting the dashboard
- Default API URL is `http://localhost:8089` (configurable via env variables)
- The dashboard uses TypeScript with strict mode enabled
