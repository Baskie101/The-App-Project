# Kasi Exchange — the app

The Expo app itself. For what the project *is*, see the [root README](../README.md).

## Run it

```bash
npm install
npm start
```

Scan the QR code with **Expo Go** on your phone (keep it up to date — an old
Expo Go can't open an SDK 56 app). Edit a file, save, and it reloads instantly.

Step-by-step version, including what to do when the phone won't connect:
**[HOW_TO_TEST.md](HOW_TO_TEST.md)**

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Dev server for **Expo Go**. This is the one you want. |
| `npm run start:dev-client` | Dev server for a custom EAS build (see [BUILD_MY_APP.md](BUILD_MY_APP.md)). |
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

- **[HOW_TO_TEST.md](HOW_TO_TEST.md)** — run it on your phone.
- **[SETUP-DATABASE.md](SETUP-DATABASE.md)** — turn on the real shared Supabase database.
- **[BUILD_MY_APP.md](BUILD_MY_APP.md)** — build a standalone APK (optional).

> **Before `eas build`:** run `npm install` and commit the updated
> `package-lock.json` first. EAS runs `npm ci` in the cloud, which fails if the
> lockfile and `package.json` disagree.
