# FckCensor Mini — 0.1.0

Telegram Mini App frontend starter, mobile-first and compatible with iOS Safari.

## What is implemented
- Responsive dark interface
- Catalogue search
- Local favourites (localStorage)
- JSON catalogue loader
- Telegram WebApp initialization (`ready`, `expand`)
- About/instructions screen

## Important limitation
This is a frontend starter. It does **not** yet connect to the upstream FckCensor dataset because the exact upstream repository/schema/API has to be verified and mapped. It also cannot patch audio inside the official Yandex Music iOS app. The catalogue can expose verified track links, but playback handoff needs a separate integration.

## Run locally
```bash
npm install
npm run dev
```

## Connect a catalogue
1. Copy `.env.example` to `.env`.
2. Set `VITE_CATALOG_URL` to a public HTTPS JSON endpoint.
3. Restart the dev server.

Supported JSON shapes:
- A top-level array of track objects
- An object with `tracks`, `replacements`, or `items` array

Recognized fields include `id`, `artist`/`performer`, `title`/`censoredTitle`, `cleanTitle`/`originalTitle`, `originalUrl`, `cleanUrl`.

## Telegram setup
1. Deploy the built `dist/` folder to a static host with HTTPS.
2. Create a bot with `@BotFather`.
3. Use `/newapp`, select the bot, and set the deployed HTTPS URL.
4. Open the app from the bot's menu button.

A production version should verify Telegram `initData` server-side before adding user accounts or syncing favourites.

## Next milestone
- Verify and map the upstream FckCensor data source.
- Add a small API/proxy for catalogue refresh and normalization.
- Add verified Yandex Music deep-link handling.
- Add optional Telegram CloudStorage sync.
