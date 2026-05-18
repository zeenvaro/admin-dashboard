# ZEENVARO E-Commerce Ecosystem

Premium, multilingual (AR/FR/EN) wellness e-commerce platform built with Next.js 15, TypeScript, and Supabase.

## Features

- **Multilingual Support**: Arabic (RTL), French, and English.
- **Admin Dashboard**: Full product, order, and customer management.
- **E-commerce Engine**: Persistent cart, multi-step checkout, and localized payment methods.
- **SEO Optimized**: Dynamic sitemaps, robots.txt, and JSON-LD structured data.
- **Conversion Focused**: Upsell offers, order bumps, and sticky mobile CTAs.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS v4
- **Database**: Supabase
- **Internationalization**: next-intl
- **Animations**: Framer Motion

## Supabase Integration

The project is connected to Supabase using the following table structure:
- `products`: Inventory management.
- `orders`: Customer orders and status.
- `blog_posts`: Content management.
- `settings`: Global site configuration.

Helpers are located in `src/lib/db.ts` with built-in mock fallbacks to ensure the site never breaks.
- **Icons**: Lucide React

## Setup

1. **Clone and Install**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Copy `.env.example` to `.env.local` and fill in your Supabase credentials.

3. **Database Schema**:
   Run the SQL script found in `artifacts/supabase_schema.md` in your Supabase SQL Editor.

4. **Run Locally**:
   ```bash
   npm run dev
   ```

## Deployment

Optimized for Vercel. Connect your repository and add the environment variables to the Vercel dashboard.
