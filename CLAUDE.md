# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Prépa FPC is a French-language exam preparation platform for the FPC (Formation Professionnelle Continue) nursing school entrance exam (concours IFSI). It helps healthcare workers (aides-soignants, auxiliaires de puériculture) prepare for both the written and oral exams.

## Tech Stack

- **Framework**: Next.js 16 with App Router (JavaScript, not TypeScript despite tsconfig)
- **Styling**: Tailwind CSS v4 (via PostCSS plugin)
- **Backend/Auth**: Supabase (auth + database + storage)
- **AI**: Gemini API (for oral exam CV analysis)
- **Email**: SMTP direct sur la boîte Infomaniak du domaine via `nodemailer` (`lib/email.js`, depuis le 2026-09-27, Resend retiré, même montage que prepa-police.fr et prepa-atsem.fr). Expéditeur = `SMTP_USER` (`support@prepa-fpc.fr`), jamais un `noreply@` : le `from` doit être la boîte authentifiée, sinon SPF/DKIM ne couvrent pas l'envoi et le DMARC du domaine (`p=reject`) fait refuser le message. Prérequis DNS : SPF `v=spf1 include:spf.infomaniak.ch -all` à la racine de prepa-fpc.fr. Les e-mails d'auth Supabase (confirmation, mot de passe oublié) passent par le même SMTP, déclaré dans Supabase › Authentication › SMTP Settings.
- **Deployment**: Vercel

## Commands

- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm run lint` — Run ESLint

## Architecture

All pages are client components (`'use client'`) using plain `.js` files in the App Router (`app/` directory). There is no component library or shared component extraction — navigation bars, auth logic, and SVG icons are duplicated inline across pages.

### Key files

- `lib/supabase.js` — Single Supabase client instance (uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- `lib/email.js` — Envoi des e-mails en SMTP (nodemailer) : `sendEmail` est le point d'entrée unique (formulaires contact, support et avis, relances d'essai de `app/api/emails/check`), `getTransporter()` renvoie `null` si le SMTP n'est pas configuré.
- `app/(public)/page.js` — Titre et description de l'accueil (server component) ; le contenu de la page est dans `app/(public)/accueil.js`
- `app/qcm/page.js` — Main quiz engine with hardcoded question bank (20 questions covering dose calculations, percentages, cross-products, mental math, equations, conversions)
- `app/dashboard/page.js` — Authenticated user dashboard with sidebar navigation (stats, history, profile, subscription tabs all in one file)
- `app/oral/page.js` — Oral exam prep: uploads CV PDF, sends to Gemini API, generates personalized interview questions
- `app/api/oral/route.js` — API route that receives PDF, sends to Gemini 2.5 Flash, returns JSON array of 10 interview questions
- `app/admin/page.js` — Admin panel for blog article CRUD (restricted to a hardcoded admin email)
- `app/(public)/blog/page.js` and `app/(public)/blog/[slug]/page.js` — Blog with articles stored in Supabase `articles` table. Server components (contrairement au reste du site) : le texte doit être dans le HTML envoyé, pour Google et les IA. Les parties liées au visiteur (vues, votes, pagination) sont dans `[slug]/interactions.js` et `liste.js`.
- `app/(public)/blog/couverture.js` — Image de couverture d'un article via `next/image` (taille adaptée, WebP), avec repli sur le fichier d'origine
- `vercel.json` — Fonctions exécutées à Francfort (`fra1`), à côté de la base Supabase
- `lib/prompts/themes-redaction.js` — Les 20 thèmes de rédaction et le tirage au sort fait par le serveur (un thème vu ne revient qu'après tous les autres, examens blancs compris)
- `lib/articles.js` — Lecture des articles côté serveur, sans cache (blog et `app/sitemap.js`)
- `app/auth/page.js` — Auth page (login/signup)
- `app/login/page.js` and `app/signup/page.js` — Redirect to `/auth`
- `app/calculs-doses/page.js` — Dose calculation formulas reference page
- `app/tarifs/page.js` — Pricing page

### Auth pattern

Every authenticated page follows the same pattern: check `supabase.auth.getSession()` on mount, redirect to `/auth` if no session, listen to `onAuthStateChange`. This logic is repeated in each page file.

### Environment variables

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anonymous key
- `GEMINI_API_KEY` — Server-side only, used in `app/api/oral/route.js`
- `SMTP_HOST` (`mail.infomaniak.com`), `SMTP_PORT` (`587`), `SMTP_USER` (la boîte, `support@prepa-fpc.fr`), `SMTP_PASSWORD` (le mot de passe de la boîte, PAS celui du compte Infomaniak : erreur 535 sinon) — e-mails transactionnels. `RESEND_API_KEY` n'existe plus.

## Language

All user-facing content is in French. Maintain French for UI text, error messages, and comments when they exist.
