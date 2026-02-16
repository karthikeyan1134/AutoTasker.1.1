# AutoTasker — Frontend

A production-grade Next.js 14 frontend for AutoTasker.
Aesthetic, minimal, and fully connected to your backend.

---

## Stack
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + inline CSS variables
- **Fonts**: Instrument Serif + DM Sans (Google Fonts)
- **State**: React hooks (no external state library)

---

## Pages

| Route        | Description                              |
|--------------|------------------------------------------|
| `/`          | Landing page — hero, how it works, features, CTA |
| `/dashboard` | Full app — sidebar, task input, task list, semantic search |

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Create env file
cp .env.local.example .env.local
# Then edit .env.local and add your Railway backend URL

# 3. Run dev server
npm run dev
# → http://localhost:3000
```

---

## Connecting to Backend

In the dashboard, click **⚙️ API Settings** in the sidebar and enter your Railway URL:

```
https://your-autotasker-backend.up.railway.app
```

Or set it in `.env.local`:
```
NEXT_PUBLIC_API_URL=https://your-autotasker-backend.up.railway.app
```

**Without a backend URL** → runs in Demo Mode with realistic mock data.

---

## Deploy to Vercel (5 minutes)

```bash
# Option A: Vercel CLI
npx vercel --prod

# Option B: Vercel Dashboard
# 1. Push this folder to GitHub
# 2. Go to vercel.com → Import Project
# 3. Add env var: NEXT_PUBLIC_API_URL = your Railway URL
# 4. Deploy
```

---

## Folder Structure

```
app/
├── layout.tsx          # Root layout + metadata
├── globals.css         # Design tokens, animations, base styles
├── page.tsx            # Landing page
└── dashboard/
    ├── layout.tsx      # Dashboard layout
    └── page.tsx        # Full dashboard app

tailwind.config.ts      # Tailwind config
next.config.js          # Next.js config
tsconfig.json           # TypeScript config
```

---

## Features

- ✅ Demo mode — works without any backend
- ✅ Live API mode — connects to your Express backend
- ✅ Semantic search via `/api/search`
- ✅ Task history sidebar with clickable extractions
- ✅ Priority badges (High / Medium / Low)
- ✅ Due date detection display
- ✅ Mark tasks as complete
- ✅ Stats bar (total, high priority, completed)
- ✅ API config panel saved to localStorage
- ✅ Mobile-aware layout
