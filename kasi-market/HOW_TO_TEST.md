# 📱 How to Test Kasi Exchange on Your Phone

A simple guide for testing the app on your phone using **Expo Go**.

## One-time setup (do this once)

1. **Install "Expo Go"** on your phone from the Google Play Store (Android) or App Store (iPhone).
   Make sure it's **up to date** — this app is built on Expo SDK 56, and an older
   Expo Go won't be able to open it (it may crash on the splash screen).
2. **Connect your phone to the same WiFi as your computer.** They must be on the same network to talk to each other.
3. **Install the dependencies once:** `npm install`

## Every time you want to test

1. Open the project in your terminal and run:

   ```
   npm start
   ```

2. A **QR code** appears in the terminal.
   - **Android:** Open Expo Go → tap "Scan QR code" → point at the screen.
   - **iPhone:** Open the Camera app → point at the QR code → tap the pop-up.

3. The app loads on your phone. Now just **edit your files and save** — the app updates on your phone automatically (this is called "Fast Refresh"). No need to rescan.

4. When you're done, click the terminal and press **Ctrl + C** to stop.

## Handy keys (while the server is running)

| Press | What it does                          |
|-------|---------------------------------------|
| `r`   | Reload the app from scratch           |
| `j`   | Open the debugger                     |
| `Ctrl + C` | Stop the server                  |

## If the phone can't connect

- Double-check the phone and computer are on the **same WiFi**.
- As a backup, type the address into Expo Go manually:
  `exp://YOUR-COMPUTER-IP:8081`
  (To find YOUR-COMPUTER-IP, the address shows next to the QR code when you run `npm start`.)
- Still stuck? Run with a tunnel, which works across different networks:

  ```
  npx expo start --tunnel
  ```
