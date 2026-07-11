# 📱 How to Test Kasi Exchange on Your Phone

## Why not Expo Go?

Short version: **it can't open this app, and that's not something we can fix.**

Expo Go only ever supports **one** SDK version at a time — whatever's currently
in the Play Store / App Store. Right now that's **SDK 54**. Kasi Exchange is
built on **SDK 56**. Updating Expo Go won't help; the store build simply hasn't
caught up yet.

So instead you install **your own** copy of the app once (a "development build").
It behaves exactly like Expo Go — scan a QR, edit code, watch it update live —
except it's yours and it understands SDK 56.

If you haven't built it yet: **[BUILD_MY_APP.md](BUILD_MY_APP.md)** (~15 minutes,
one time, free).

## One-time setup

1. Build and install your app — see **[BUILD_MY_APP.md](BUILD_MY_APP.md)**.
2. **Connect your phone to the same WiFi as your computer.** They have to be on
   the same network to talk to each other.
3. **Install the dependencies once:** `npm install`

## Every time you want to test

1. In your terminal:

   ```
   npm start
   ```

2. A **QR code** appears.
   - Open your **Kasi Exchange** app on the phone (**not** Expo Go) and scan it.

3. The app loads. Now just **edit your files and save** — it updates on your
   phone automatically (this is "Fast Refresh"). No need to rescan.

4. When you're done, click the terminal and press **Ctrl + C** to stop.

## Handy keys (while the server is running)

| Press | What it does                          |
|-------|---------------------------------------|
| `r`   | Reload the app from scratch           |
| `j`   | Open the debugger                     |
| `Ctrl + C` | Stop the server                  |

## If the phone can't connect

- Double-check the phone and computer are on the **same WiFi**.
- As a backup, type the address into the app manually:
  `exp://YOUR-COMPUTER-IP:8081`
  (YOUR-COMPUTER-IP shows next to the QR code when you run `npm start`.)
- Still stuck? Run with a tunnel, which works across different networks:

  ```
  npx expo start --dev-client --tunnel
  ```

## Do I have to rebuild every time I change something?

**No.** The build is just a shell. Your actual code is served live from your
computer. Screens, text, colours, logic — edit and save, it updates instantly.

You only rebuild when you add a **new native module** (a package that needs
phone hardware, e.g. camera, maps, push notifications).
