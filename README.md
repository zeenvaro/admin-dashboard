# ZEENVARO Premium E-Commerce Platform

Premium multilingual wellness e-commerce website with admin dashboard, Supabase, and Vercel deployment.

## Project Overview
ZEENVARO is a modern e-commerce platform focused on "Daily Rituals". It features a storefront supporting Arabic, French, and English, along with a full governance portal (Admin Dashboard) to manage products, orders, users, and content.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS & Framer Motion
- **Database & Auth**: Supabase (PostgreSQL)
- **Internationalization**: next-intl

## Environment Variables
Create a `.env.local` file based on `.env.example`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_META_PIXEL_ID=your_meta_pixel_id
NEXT_PUBLIC_GA_ID=your_ga_id
```

## Local Setup
1. Clone the repository
2. Run `npm install` to install dependencies
3. Set up the `.env.local` file
4. Run `npm run dev` to start the local development server

## Supabase Setup
You need a Supabase project. The necessary database schema handles:
- E-commerce logic (products, orders, customers)
- Admin profiles and RBAC (Role-Based Access Control)
- System logs

Ensure the `supabase_admin_schema.sql` script is run in your Supabase SQL Editor.

## Admin Dashboard Notes
- **Access**: Navigate to `/admin/login`.
- **First Admin**: The first user to sign up at `/admin/signup` will be granted the `super_admin` role. Once the first super admin is created, public signup is disabled.
- **Roles**: super_admin, manager, viewer.
- **Security**: The admin dashboard is protected via Row Level Security (RLS) in Supabase and Next.js middleware.

## Vercel Deployment
This project is optimized for deployment on Vercel.
1. Connect this GitHub repository to Vercel.
2. Add the environment variables from `.env.local` to Vercel.
3. Deploy!
