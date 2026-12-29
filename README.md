# Bolkar

**Live:** https://usebolkar.pages.dev

**A survey you answer by talking.** *Bolkar* (बोलकर) means "by speaking" in Hindi.

Forms fail people who find reading or typing hard. Bolkar asks each question out loud in the person's language, listens to the answer, and asks one gentle follow-up when the answer is vague. The people running the survey get the main reasons in English, each backed by real recordings.

This version runs one survey for a school: **Why do children miss school?**

Built for the Sarvam Year-End Hackathon 2026, Open Initiative track.

## How it uses Sarvam

| Step | Sarvam product |
|---|---|
| Put questions and screen text into the person's language | Mayura (`mayura:v1`) |
| Read each question aloud, with a voice made for that language | Bulbul (`bulbul:v4-flash`) |
| Write down the answer, and translate it to English | Saaras (`saaras:v4`) |
| Decide if the answer is too vague and needs a follow-up | Sarvam Prism (`sarvam-prism`) |
| Write the follow-up, and sort answers into reasons | Sarvam 105B (`sarvam-105b`) |

The model only sorts answers. The counts on the results page are done in code.

**Languages:** Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia and English.

## Run it

You need Node 22 or newer and a key from [Indus](https://indus.sarvam.ai).

```bash
npm install
cp .env.example .env.local   # then add your SARVAM_API_KEY
npm run db:local             # makes the database on your computer, once
npm run dev
```

Open http://localhost:3000 for the landing page, `/survey` for the survey and `/results` for the results.

To ask something else, edit [`lib/survey.ts`](lib/survey.ts).

## Deploy it to Cloudflare

Bolkar runs on Cloudflare Workers, with one D1 database for answers, recordings and saved translations.

```bash
npx wrangler login
npx wrangler d1 create bolkar          # copy the database_id into d1_databases in wrangler.jsonc
npm run db:live                        # makes the tables
npm run deploy
npx wrangler secret put SARVAM_API_KEY # paste the key when asked
```

The app itself is the `bolkar` Worker. The small project in `cloudflare-address/` only gives it the `usebolkar.pages.dev` address, so it does not need deploying again unless you change that folder (`cd cloudflare-address && npx wrangler pages deploy --branch main`).

When the tables need to change, add a new file in `migrations/` and run `npm run db:live` again.

## Test it without a key

`npm run mock` starts a stand-in for Sarvam with fake replies. Leave it running and use a second terminal for the rest.

```bash
SARVAM_BASE_URL=http://localhost:4010 SARVAM_API_KEY=test npm run dev
node scripts/check.mjs http://localhost:3000
```

The fake translations are saved in your local database. Clear them before using a real key:

```bash
npx wrangler d1 execute bolkar --local --command "delete from cache"
```

## Privacy

- People agree before recording starts, and the notice is read aloud in their language.
- Recordings go to Sarvam AI to be understood, and are stored with the answers.
- **The results page has no login.** Anyone with the link can hear the answers, and the notice says so.
- People can delete their answers from the last screen, which removes the recordings too. An AI summary already made from them may stay in the cache.

## Limits

- Each answer can be up to 28 seconds.
- Translations are automatic. Have a fluent speaker check them before a real survey.
