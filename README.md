# Cash Splitter

Split any bill in under a minute. Snap the receipt, check the items, and send one link. Friends tick what they had and see exactly what they owe.

**Website:** [cash-splitter-v22.netlify.app](https://cash-splitter-v22.netlify.app/)

## How it works

1. **Snap the receipt.** Take a photo or pick one from your gallery.
2. **Items appear.** AI reads every item, price, tax and service charge.
3. **Fix anything.** Edit, add or remove items before you share.
4. **Send one link.** Friends open it in any browser, tick their items and see their share.

## What's in this repo

| Folder | What it is |
| --- | --- |
| `app/` | The mobile app (Expo SDK 58, React Native, TypeScript, NativeWind). |
| `api/` | The receipt API, a Vercel function that sends the photo to Google Gemini and returns the items. |
| `scripts/` | A local dev server for the API. |
| `static-web/` | The page friends open from the share link. Plain HTML, CSS and JS. |
| `landing-page/` | The marketing site with the Android download. |

The AI key lives only on the server. The app never sees it.

## Free AI

Receipt reading uses the **free tier of the Gemini API**. No billing account or card is needed.

- The server tries the cheapest models first:
  1. `gemma-4-26b-a4b-it`: free-only (there is no paid tier, so it never bills), the biggest free quota (about 30 requests a minute, 14,400 a day).
  2. `gemini-3.5-flash-lite`: free tier, fast and reliable. Used when Gemma is busy.
  3. `gemini-3.1-flash-lite`: free tier, a last resort.
- Change the order with `GEMINI_MODELS` in `.env`.
- Free tier limits are per Google Cloud project and reset daily. If you hit them, the app asks the user to wait a minute.
- On the free tier, Google may use requests to improve its products. Don't scan anything private.

## Run it locally

You need Node.js 22.13+ (or 24.3+) and a free Gemini API key.

**1. Get a key.** Go to [Google AI Studio → API keys](https://aistudio.google.com/apikey), sign in and click **Create API key**.

**2. Start the API** (repo root):

```bash
npm install
cp .env.example .env   # then paste your key after GEMINI_API_KEY=
npm run dev            # http://localhost:3000/api/parse-receipt
```

**3. Start the app** (in a second terminal):

```bash
cd app
npm install
npm start
```

Open it in a development build, an emulator or the web (`w`). In development the app finds the API on the same computer automatically. Your phone and computer need to be on the same Wi-Fi.

**Tests and checks:**

```bash
npm test              # API parser tests (repo root)
npm run typecheck     # API types (repo root)
cd app && npx tsc --noEmit && npm run lint
```

## Deploy

**API (Vercel):** import this repo in Vercel with the repo root as the project root. Add `GEMINI_API_KEY` under *Settings → Environment Variables*. The endpoint is `https://<your-project>.vercel.app/api/parse-receipt`.

**App:** set `EXPO_PUBLIC_API_URL` to your Vercel URL before building, for example in `app/.env` or as an EAS environment variable, then:

```bash
cd app
npm run build:android
```

**Share page and landing page:** both are static folders. Deploy each to Netlify (or any static host). If the share page moves, update `WEB_SHARING.BASE_URL` in `app/src/lib/constants/app-constants.ts`.

**Security:** `/api/parse-receipt` is public, so it limits each IP to 5 requests a minute and 50 a day, and all clients together to `DAILY_REQUEST_CAP` (default 1000) a day. These counters live in memory, so on Vercel each warm instance counts on its own and a cold start resets them. For real protection:

- Add a [Vercel Firewall](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) rate-limit rule for `/api/parse-receipt`.
- Keep `GEMINI_API_KEY` in an AI Studio project that never has billing enabled, so abuse can only pause the free quota, never run up a bill.
- Set `ALLOWED_ORIGINS` if a website calls the API from the browser. The native app sends no `Origin` and needs nothing.

## App structure

- `app/src/app/`: thin Expo Router routes
- `app/src/features/`: one folder per screen (`home`, `camera`, `preview`, `edit-items`, `share`)
- `app/src/components/`: shared UI pieces
- `app/src/lib/`: receipt state, the API client, constants and helpers

## Contributing

Pull requests are welcome. Good first ideas:

- **iOS builds.** The app ships for Android today.
- **Long receipts.** Let people take more than one photo for a single bill.

Fork the repo, make your change and open a pull request.

## License

[MIT](LICENSE)
