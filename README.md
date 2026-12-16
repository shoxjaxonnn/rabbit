# Tasdiq

Ta'limdagi yashirin bilim tafovutini aniqlash: HEMIS baholari + AI ovozli diagnostika → **tasdiqlangan o'zlashtirish**.

- `client/` — React + TypeScript + Tailwind (dekanat, o'qituvchi va talaba panellari)
- `server/` — Express + TypeScript: Claude (baholash, adaptiv savollar, reja), ElevenLabs STT (Scribe), PostgreSQL

## Ishga tushirish

```bash
cp .env.example .env        # CLAUDE_LLM_API, ELEVEN_LABS, DATABASE_URL ni to'ldiring
npm --prefix server install
npm --prefix client install
npm --prefix server run dev # http://localhost:8787
npm --prefix client run dev # http://localhost:5173 (/api → 8787)
```

`DATABASE_URL` bo'lmasa, natijalar server xotirasida saqlanadi (qayta ishga tushganda yo'qoladi).

## API

| Endpoint | Vazifa |
|---|---|
| `GET /api/health` | kalitlar va baza holati |
| `POST /api/stt` | `audio` (WAV) → ElevenLabs transkript |
| `POST /api/interview/turn` | javobni rubrika bo'yicha baholash + keyingi adaptiv savol |
| `POST /api/interview/finish` | yakuniy natija, ildiz bo'shliq, shaxsiy reja → saqlash |
| `GET /api/results/latest?student=` · `GET /api/results/:id` | saqlangan natijalar |
| `POST /api/assistant` | dekanat/o'qituvchi uchun AI yordamchi |
| `POST /api/syllabus/parse` | sillabus matni → mavzular grafi va savollar |

## Vercel

Frontend `client/dist` dan statik beriladi, backend `api/index.mjs` serverless funksiyasi.
Server kodi o'zgarsa bundle'ni qayta yig'ing: `npm --prefix server run build:vercel`.
Vercel Environment Variables: `CLAUDE_LLM_API`, `ELEVEN_LABS`, `DATABASE_URL` (hosted Postgres).
