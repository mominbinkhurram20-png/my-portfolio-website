# Momin bin Khurram — Personal Graphic Designer Portfolio

A full-stack, editorial minimalist portfolio website and private Studio CMS built with **Next.js App Router**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **dnd-kit**, **Zod**, and **Supabase** (PostgreSQL + Auth + Storage + Row Level Security).

## Key Features

- **Creative Editorial Public Site**
  - Custom `#111318` / `#191D24` / `#F5F4EF` / `#A3A7B0` / `#B7F36B` palette with **Space Grotesk**, **Inter**, and **Bebas Neue**.
  - Live admin-managed **availability indicator**.
  - **Interactive folder-based portfolio** (`/portfolio`) with expandable/collapsible categories and nested subcategories under **Social Media Design** (Digital Marketing Agencies, Real Estate & Property Marketing, Islamic Designs, Beauty & Skincare, Land Listings, Business & Corporate, Other Industries).
  - Dedicated gallery pages supporting **Grid / Masonry toggle**, multi-image **lightbox navigation**, keyboard shortcuts, and **HTML5/YouTube/Vimeo video playback**.
  - Editorial **About** page populated strictly from Momin's CV (residential address intentionally kept private).
  - Functional **Contact** page with Zod validation, honeypot spam protection, and database inbox storage.
- **Private Admin Dashboard (`/admin`)**
  - Protected with real **Supabase Auth** + explicit `public.admin_users` allowlist + strict PostgreSQL **Row Level Security**.
  - **No public signup.**
  - Overview KPIs (Total/Published/Draft projects, categories, media count, unread inquiries, recent activity log).
  - **Category & Subcategory Manager**: unlimited nesting, cover upload/picker, reorder, hide/show, Draft / Published / Unpublished states, private Preview.
  - **Projects Manager**: drag-and-drop reordering, search & filters, duplicate, delete, quick publish/unpublish.
  - **Project Editor**: multi-image uploads, video file upload or YouTube/Vimeo/MP4 embed URLs, reorderable gallery items, captions/alt text, Save Draft / Preview / Publish / Unpublish.
  - **Media Library**: drag-and-drop uploads to Supabase Storage, automatic client-side WebP optimization, preview modal, copy URL, replace asset, delete unused asset, reusable picker modal across the CMS.
  - **Profile & CV Manager**: edit name, title, intro, about, philosophy, availability badge, contact info, experience, education, skills, and social links.
  - **Inbox**: read/unread, archive, delete, and reply to contact form submissions.

## Local Setup & Supabase Configuration

1. **Install dependencies**
   ```bash
   cd momin-portfolio
   npm install
   ```

2. **Create a Supabase Project**
   - Sign in at https://supabase.com and create a new project.
   - Go to **Authentication → Providers → Email** and **disable public Sign Ups** (`Allow new users to sign up` = OFF).

3. **Run the Database Schema & Seed**
   - Open **SQL Editor** in Supabase.
   - Paste and run [`supabase/schema.sql`](supabase/schema.sql) — creates all tables, triggers, Row Level Security policies, and the `portfolio-media` Storage bucket.
   - Paste and run [`supabase/seed.sql`](supabase/seed.sql) — loads Momin's CV profile, experience, education, skills, main categories, 7 Social Media subcategories, and replaceable sample project slots.

4. **Create & Authorize Your Admin Account**
   - Go to **Authentication → Users → Add user → Create new user** with your email and a strong password.
   - Copy the newly created user's UUID and run in **SQL Editor**:
     ```sql
     INSERT INTO public.admin_users (user_id, email)
     VALUES ('YOUR-USER-UUID-HERE', 'mominbinkhurram20@gmail.com');
     ```

5. **Configure Environment Variables**
   - Copy `.env.example` to `.env.local`:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
     NEXT_PUBLIC_SITE_URL=http://localhost:3000
     ```
   - Never expose any `service_role` key to client code or prefix it with `NEXT_PUBLIC_`.

6. **Run Development Server**
   ```bash
   npm run dev
   ```
   - Public site: `http://localhost:3000`
   - Admin dashboard: `http://localhost:3000/admin`

## Deploying to Vercel

1. Push the `momin-portfolio` directory to a GitHub/GitLab repository (or set **Root Directory** to `momin-portfolio`).
2. Add the same environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`) in Vercel Project Settings.
3. Deploy — `sitemap.xml`, `robots.txt`, and dynamic Open Graph images are generated automatically.

## Security Notes

- Every database table uses **Row Level Security (RLS)**. Anonymous visitors can only read rows with `status = 'published'` (and `is_visible = true`).
- Draft and unpublished projects/categories are strictly inaccessible publicly and can only be viewed via `/admin/preview/...` when authenticated as an allowlisted admin.
- All Server Actions re-verify `supabase.auth.getUser()` **and** membership in `public.admin_users`.
- Residential address from the CV is intentionally omitted from all public database rows and templates.
