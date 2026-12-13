# Portfolio

My developer portfolio: a React single-page app with a private admin dashboard, backed by Supabase and deployed on Vercel.

**Live:** [lleoparden.vercel.app](https://lleoparden.vercel.app)

![Home page](docs/home.png)

| Projects with combined filters | Command palette |
|---|---|
| ![Projects page](docs/projects.png) | ![Command palette](docs/palette.png) |

## Features

- **Command palette (Ctrl K).** Ranked search across pages, project write-ups and technologies, plus actions such as copying my email. Picking a technology opens the projects page already filtered.
- **Filters that live in the URL.** Text search and technology tags combine (`/projects?q=rag&tech=Python`), so any filtered view can be shared or bookmarked.
- **Admin dashboard at `/admin`.** Edit projects, experience and skills without a deploy, read the contact inbox, and see page views. Built with [Astryx](https://www.npmjs.com/package/@astryxdesign/core) and lazy-loaded so it never touches the public bundle.
- **Contact inbox.** The form posts straight to Postgres behind row-level security with a honeypot field. Only the admin login can read messages.
- **Own analytics.** Page views are counted in the same database. No analytics scripts, no cookies.
- **Works without a backend.** If no Supabase keys are set, the site falls back to the built-in content in `src/content.ts` and hides the contact form.

## Stack

React 19, TypeScript, Vite, React Router, Framer Motion, Supabase (Postgres, Auth, row-level security), Astryx for the admin, deployed on Vercel.

## Run it locally

```bash
npm install
npm run dev
```

The site runs without any configuration. To turn on the contact form, analytics and the admin, create `.env.local`:

```bash
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

The anon key is safe to ship to the browser. Access is enforced by row-level security, not by hiding the key.

## Set up Supabase

1. Create a project and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor. It creates `site_content`, `messages`, `page_views` and `admins`, with policies that let visitors insert messages and page views and nothing else.
2. In Authentication, add a user with your email and a strong password.
3. Make that user an admin by running the commented line at the bottom of `schema.sql`, with your email.
4. Sign in at `/admin`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run lint` | Run ESLint |
| `npm test` | Run the content tests |
| `npm run preview` | Preview the production build |

## Deploy on Vercel

`vercel.json` already sets the Vite framework, the single-page-app rewrite and the security headers. Import the repository in Vercel (or run `vercel --prod`), set the two `VITE_SUPABASE_*` environment variables, and deploy.

## Project layout

```
src/
  pages/        Home, Projects, Work (one project), Experience, About, Contact
  components/   ProjectCard, CommandPalette, PageHead, Reveal
  admin/        Dashboard: Overview, Messages, Content editor
  lib/          Supabase client, content loading, search ranking
  content.ts    Built-in content and project images
supabase/       Database schema and policies
public/projects Project images
```

## Images

Project images are real captures of the live sites or the demo video where those exist (Naqsh, Vectr, WAQI-QR). TrustFlow, SONiC-GUI and Local RAG have nothing public to capture, so they use drawn illustrations, labelled as such on each project page.
