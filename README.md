# cankoroot — Portfolio & Engineering Journal

Burak "cankoroot" Yaldız kişisel portfolyo, teknik blog ve gelişim günlüğü.

## Yığın (Stack)

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript (strict)
- **Stil:** Tailwind CSS v4 + `@tailwindcss/typography`
- **Veritabanı / ORM:** PostgreSQL (Supabase uyumlu) + Prisma 7 (`@prisma/adapter-pg`)
- **3D & Hareket:** Three.js + React Three Fiber + Drei + Framer Motion + Lenis
- **İçerik & Güvenlik:** Unified (`remark` / `rehype-sanitize`) + Shiki JS Regex Engine + Zod v4

## Geliştirme

```bash
npm install
cp .env.example .env.local
npx prisma generate
npm run dev
```

`DATABASE_URL` tanımlı olmadığında uygulama otomatik olarak tam iki dilli (`tr`/`en`) bellek içi mock repository üzerinde çalışır.

## Veritabanı & RLS

- Prisma 7 bağlantı URL'i `prisma.config.ts` üzerinden `DIRECT_URL` (fallback `DATABASE_URL`) olarak okunur.
- `prisma db push` veya migration sonrasında Supabase SQL Editor üzerinde `prisma/rls-policies.sql` dosyası uygulanmalıdır.
