# TRACEBACK AI — Bengaluru Civic Intelligence Grid

**TRACEBACK AI** (`bengaluru`) is a dual-theme (Light / Dark) civic issue reporting, Red-Zone clustering, and municipal dispatch platform for Bengaluru wards, powered by **Agnes AI** (`gpt-5-nano`).

## Key Features
- **Smart Issue Reporting & Deduplication:** Citizens submit issues with photo proof, GPS/map pins, and ward/category selection; overlapping reports around a hotspot merge into **Red Zones** with `+1` signal boosting.
- **Category-Aware Map & Gov Portal:** Interactive Leaflet map of Bengaluru with category icons (`Road & Pothole`, `Garbage & Blackspots`, `Water & BWSSB`, `Streetlight & BESCOM`, `Stormwater Drain`, `Traffic & Signal`) and a role-gated **Gov Portal** for dispatchers to update completion progress, assigned field associates, and ETAs.
- **Citizen Hub & Karma Points:** Track filed vs. solved tickets, earn `+25` Karma points per report, and preview upcoming gift redemptions under **Redeem**.
- **Agnes AI Chat & Namma Bot Mascot:** Interactive chat drawer powered by `/api/chat` (`gpt-5-nano`) alongside the Namma Bot voice mascot.
- **Hidden 5-Click Developer Mode:** Clicking the **TRACEBACK AI** logo 5 times toggles a smooth dim + **DEVELOPER MODE ACTIVE** banner and glides the Turbopack inspector drawer diagonally to the bottom-left.

## Environment Variables
Create a `.env.local` file in the project root:

```env
OPENAI_API_KEY=your_openai_api_key_here
AGNES_API_KEY=your_agnes_ai_key_here
AGNES_BASE_URL=your_agnes_base_url_here

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
