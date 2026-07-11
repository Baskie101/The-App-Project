# Kasi Exchange — the app

The Expo app itself. For what the project *is*, see the [root README](../README.md).

## Run it

> **Expo Go can't open this app.** It supports one SDK at a time (currently 54);
> this is SDK 56. Build your own copy once — free, ~15 min:
> **[BUILD_MY_APP.md](BUILD_MY_APP.md)**.

```bash
npm install
npm start
```

Scan the QR code with **your** Kasi Exchange app. Edit a file, save, and it
reloads instantly — no rebuild.

Step-by-step version, including what to do when the phone won't connect:
**[HOW_TO_TEST.md](HOW_TO_TEST.md)**

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Dev server for your development build. This is the one you want. |
| `npm run android` / `ios` | Same as `npm start`, but opens the emulator/simulator directly. |
| `npm run web` | Runs in the browser. |
| `npm run lint` | Lint. |

## Layout

Routing is file-based ([expo-router](https://docs.expo.dev/router/introduction)) —
a file in `src/app/` *is* a route.

```
src/
├── app/          screens & routes (file-based)
├── components/   shared UI
├── context/      app state (auth, cart, listings, transactions, …)
├── data/         seed data + the swappable backend (local ⇄ Supabase)
├── constants/    fees, currencies, theme
└── hooks/
```

Only screens and layouts belong in `src/app/`. Everything else goes elsewhere in
`src/`.

## Docs

- **[BUILD_MY_APP.md](BUILD_MY_APP.md)** — build your test app. Required, once.
- **[HOW_TO_TEST.md](HOW_TO_TEST.md)** — run it on your phone, day to day.
- **[SETUP-DATABASE.md](SETUP-DATABASE.md)** — turn on the real shared Supabase database.

> **Before `eas build`:** run `npm install` and commit the updated
> `package-lock.json` first. EAS runs `npm ci` in the cloud, which fails if the
> lockfile and `package.json` disagree.
