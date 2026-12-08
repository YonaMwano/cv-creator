# AI CV Creator

Professional AI-powered CV / resume builder built with **Next.js 15**, **Neon PostgreSQL**, and **Groq** models.

- **Text polishing & extraction**: `openai/gpt-oss-120b`
- **Vision (image CV extraction)**: `qwen/qwen3.8-27b`
- **Template**: Exact professional layout (dark sidebar + main content) matching the provided Saumu CV design
- **Exports**: Server-side PDF (Puppeteer + Chromium) and Word DOCX — no browser print

## Features

1. **Register / Login** (JWT cookie auth, no admin panel)
2. **Two creation modes**
   - Manual form for every section (profile, skills, languages, work, education, references, declaration, photo)
   - Upload existing PDF / Word (.docx) / image → AI extracts + polishes
3. **AI polish** on every save (grammar, professional tone, structured JSON, no markdown)
4. **Download** polished PDF or Word that follows the template style

## Setup

### 1. Database (Neon)

1. Open your Neon project SQL Editor
2. Paste and run the entire contents of `schema.sql`
3. Tables created: `users`, `cvs`, `cv_uploads`

### 2. Environment

```bash
cp .env.example .env.local
```

Values already filled with the credentials you provided:

- `DATABASE_URL` — Neon connection string
- `GROQ_API_KEY` — Groq API key
- `JWT_SECRET` — change in production

### 3. Install & run

```bash
npm install
npm run dev
```

Open http://localhost:3000

### 4. Deploy (Vercel)

1. Push the project to GitHub
2. Import in Vercel
3. Set environment variables: `DATABASE_URL`, `GROQ_API_KEY`, `JWT_SECRET`
4. Deploy. `vercel.json` already configures longer function timeout for AI + PDF generation.

> **Note**: PDF generation uses `@sparticuz/chromium` which is designed for Vercel serverless. First cold start may take a few extra seconds.

## Project structure

```
src/
  app/
    api/
      auth/          # register, login, logout
      cv/
        create/      # save + AI polish
        extract/     # PDF / Word / image → structured CV
        generate/    # PDF & DOCX download
        list/ [id]/
    create-cv/       # dual-mode form UI
    dashboard/
    login/ register/
  lib/
    db.ts            # pg + Neon
    auth.ts          # bcrypt + JWT cookies
    groq.ts          # polish + extract (text + vision)
    template.ts      # exact HTML template for PDF
  types/cv.ts
schema.sql
vercel.json
```

## API overview

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Sign out |
| POST | `/api/cv/create` | Create/update CV (optional AI polish) |
| POST | `/api/cv/extract` | Upload file → extract + polish |
| GET | `/api/cv/list` | List current user's CVs |
| GET | `/api/cv/[id]` | Get one CV |
| DELETE | `/api/cv/[id]` | Delete CV |
| GET | `/api/cv/generate?id=...&format=pdf\|docx` | Download PDF or Word |

## Template fidelity

The HTML template in `src/lib/template.ts` reproduces:

- Dark left sidebar (`#323b4c`) with Contact, Skills, Languages, Reference
- Right main area: Name, Title, Profile, Work Experience, Education, Declaration
- Photo (circular) when provided
- Same typography hierarchy and colours as the original uploaded CV

PDF is rendered from this HTML via headless Chromium so layout is consistent and content does not break like browser “Print to PDF”.
