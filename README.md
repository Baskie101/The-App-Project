# Kasi Exchange

A mobile marketplace where every trade is a **signed agreement**. Buyers and
sellers agree on where they're meeting, when, and how they're paying — in
writing — before money moves.

Built with [Expo](https://expo.dev) (SDK 56) and React Native.

## Four ways to trade

| | |
|---|---|
| **Buy & sell** | Post a listing, browse, add to cart, check out. |
| **Group buys** | Stokvel-style. Enough people join, the bulk price unlocks. |
| **Swaps** | Barter board — offer what you have, list what you want. |
| **Delivery** | An open job board. Post a run and set the driver's pay, or take one. |

Around all of it sits the **safe-trading flow**: a deal becomes a plain-English
agreement that both sides sign by name. Until you've signed yours, the app locks
— no browsing, no starting a second deal.

## Repo layout

```
.
└── kasi-market/     ← the Expo app (this is the whole project)
```

## Quick start

You'll need [Node.js](https://nodejs.org), and a **development build** of the app
on your phone.

> **Expo Go won't work.** It only supports one SDK version at a time — currently
> SDK 54 — and this app is SDK 56. You build your own copy once (free, ~15 min,
> Expo's cloud does it): **[BUILD_MY_APP.md](kasi-market/BUILD_MY_APP.md)**.

Once you have the app installed:

```bash
cd kasi-market
npm install
npm start
```

Scan the QR code with **your** Kasi Exchange app (not Expo Go). Edit a file,
save, and it updates on your phone instantly — no rebuilding.

Full walkthrough: **[kasi-market/HOW_TO_TEST.md](kasi-market/HOW_TO_TEST.md)**

## Docs

| File | What it covers |
|---|---|
| [BUILD_MY_APP.md](kasi-market/BUILD_MY_APP.md) | Building your test app. **Required, once.** Start here. |
| [HOW_TO_TEST.md](kasi-market/HOW_TO_TEST.md) | Running the app on your phone, day to day. |
| [SETUP-DATABASE.md](kasi-market/SETUP-DATABASE.md) | Switching from on-device storage to a real shared Supabase database. |

## Project status

This is a **working prototype**, and the honest version is worth stating:

- **No backend yet.** Everything is stored on the device (AsyncStorage). Two
  phones share nothing — listings, accounts and trades don't sync. The Supabase
  path is written and ready in `src/data/backend/`, it just needs keys filling in
  (see `SETUP-DATABASE.md`).
- **Payments are simulated.** Checkout waits 1.6 seconds and shows a tick. No
  real money moves. Stripe is the intended path.
- **Auth is a prototype.** Accounts live on-device; passwords are not hashed.
  Not fit for real users.
- Because storage is device-local, the *seller's* half of an agreement can't
  reach them yet — the two-sided signing only becomes real once the shared
  backend is on.

Everything above is deliberately isolated behind one swappable module
(`src/data/backend/`) so turning it on is a config change, not a rewrite.
