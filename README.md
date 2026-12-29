# Cash Splitter

Split any bill in under a minute. Snap the receipt, check the items, and send one link. Friends tick what they had and see exactly what they owe.

**Website:** [cash-splitter-app.vercel.app](https://cash-splitter-app.vercel.app/)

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

Every merge to `main` deploys on its own. Vercel always rebuilds (about 20 seconds); Netlify only rebuilds a site when its folder changes.

| Part | Host | Setup (once) |
| --- | --- | --- |
| API (`api/`) and share page (`static-web/`) | Vercel, one project | Import the repo with the root as the project root. Add `GEMINI_API_KEY` in *Settings → Environment Variables*. The page is at `/`, the API at `/api/parse-receipt`. Config: `vercel.json`, `.vercelignore`. |
| Landing page (`landing-page/`) | Vercel, second project | Import the repo again with the root directory `landing-page`. Vercel rebuilds `tailwind.css`. Config: `landing-page/vercel.json`. |
| Old addresses of both pages | Netlify | Keep earlier links working. Base directories `static-web` and `landing-page`. Config: `netlify.toml` and `_headers` in each folder. |

**App:** preview and production builds use the `EXPO_PUBLIC_API_URL` set in `app/eas.json`. If the API moves, change it there. To build:

```bash
cd app
npm run build:android
```

If the share page moves, update `WEB_SHARING.BASE_URL` in `app/src/lib/constants/app-constants.ts`.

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
