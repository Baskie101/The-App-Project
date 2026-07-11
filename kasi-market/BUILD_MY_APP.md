# 🛠️ Building Your Custom Test App (optional)

> **You probably don't need this.** Kasi Exchange now runs in the normal **Expo Go**
> app — just `npm start` and scan the QR. See **HOW_TO_TEST.md**. Only come back
> here if you add a feature that needs phone hardware Expo Go doesn't ship
> (custom native modules, background location, etc.).

If you do need your own build: we build it once in Expo's cloud. After that,
daily testing is `npm run start:dev-client` → scan QR → edit & save.

> ⚠️ Run these in **VS Code's Terminal** (Terminal → New Terminal), NOT in the
> chat box. The login step asks for a password, which only a real terminal can do.

## Step 1 — Make a free Expo account
Go to **https://expo.dev/signup** and sign up (it's free).
Write down your **username** and **password**.

## Step 2 — Log in on your computer
In VS Code's Terminal, type these (Enter after each):
```
cd kasi-market
eas login
```
Enter the username and password from Step 1.

## Step 3 — Build your app (the cloud does this, ~10–20 min)
```
eas build --platform android --profile development
```
- If it asks "Would you like to create a project?" → press **Enter** (Yes).
- If it asks about generating an **Android Keystore** → press **Enter** (Yes, generate).
- Then wait. It finishes with a link and a QR code.

## Step 4 — Install the app on your phone
- Scan the QR code (or open the link) it gives you.
- Download the `.apk` file and tap to install.
- If Android warns about "installing from unknown sources," tap **Allow / Install anyway** — it's your own app, it's safe.

## Step 5 — Test it!
Back in the Terminal:
```
npm run start:dev-client
```
Open your new **"Kasi Exchange"** app on your phone (NOT Expo Go) and scan the QR.

> ⚠️ Note the script is `start:dev-client`, **not** `npm start`. Plain `npm start`
> now launches in Expo Go mode, which your custom build won't connect to.

🎉 Done! From now on, every time you want to test with your custom build:
1. `npm run start:dev-client`
2. Open your Kasi Exchange app → scan the QR
3. Edit & save → it updates live

## When do I rebuild?
Only when you add a brand-new feature that needs phone hardware (camera, maps, etc.).
For normal day-to-day changes (screens, text, colors, logic), you NEVER rebuild —
just save and watch it update. 👍
