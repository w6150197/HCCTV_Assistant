# HCC TV Troubleshooting Assistant 🦅

An AI-powered technical troubleshooting assistant for student interns and production staff at the **HCC TV** station (Houston Community College). It gives friendly, step-by-step guidance for common studio problems — cameras, audio, Adobe Premiere Pro, and network/IT — so new interns can solve issues on their own before escalating to staff.

Built as a cross-platform mobile app (iOS + Android + web) with **React Native (Expo)** on the front end and **NestJS** on the back end. The AI runs on a free, built-in LLM — no API key setup required by end users.

---

## Features

- 💬 **Conversational chat** — ask a question, get numbered step-by-step answers
- ⚡ **Quick-prompt buttons** for the most common issues (camera won't record, no audio, Premiere media offline, can't access shared drive, etc.)
- 📚 **Built-in knowledge base** covering:
  - Equipment (Sony A7 III, Panasonic AW-UE150 PTZ, mics, monitors)
  - Adobe Premiere Pro new-intern guide + common issues
  - Network / IT troubleshooting
- 🕐 **Session history** stored on-device
- 🦅 **HCC branding** — Houston Community College eagle colors (gold + blue)

---

## Project structure

```
hcctv_assistant/
├── nodejs_space/        # NestJS backend API (chat endpoint, knowledge base, LLM calls)
└── react_native_space/  # React Native (Expo) mobile app (chat UI, history, theme)
```

The two folders are independent services. The mobile app calls the backend API; the backend talks to the LLM.

---

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ and [Yarn](https://yarnpkg.com/)
- [Expo CLI](https://docs.expo.dev/) (`npx expo` works without a global install)
- A terminal / command line

> **Note:** `node_modules/` and `.env` files were intentionally excluded from the repo. You install dependencies and create your own `.env` after cloning (see below).

---

## Running it locally

### 1. Backend (NestJS)

```bash
cd nodejs_space
yarn install

# create a .env file (see "Environment variables" below)
yarn start:dev        # runs on http://localhost:3000
```

API documentation is available at `http://localhost:3000/api-docs` once it's running.

### 2. Mobile app (Expo)

```bash
cd react_native_space
yarn install

# point the app at your backend
echo "EXPO_PUBLIC_API_URL=http://localhost:3000/" > .env

yarn start            # opens Expo; press 'w' for web, or run on a device/emulator
```

---

## Environment variables

**`nodejs_space/.env`**

```
# LLM API access (required for the AI chat to work)
ABACUSAI_API_KEY=your_key_here
```

**`react_native_space/.env`**

```
EXPO_PUBLIC_API_URL=http://localhost:3000/
```

> Never commit real `.env` values to a public repository. The included `.gitignore` files already exclude them.

---

## Adding this project to a new GitHub repository

1. **Create an empty repo on GitHub**
   - Go to <https://github.com/new>
   - Enter a repository name (e.g. `hcctv-troubleshooting-assistant`)
   - Choose **Public** or **Private**
   - Do **not** add a README, .gitignore, or license (this project already has them)
   - Click **Create repository**

2. **Initialize and push from your computer**

   Open a terminal in the unzipped `hcctv_assistant` folder and run:

   ```bash
   git init
   git add .
   git commit -m "Initial commit: HCC TV Troubleshooting Assistant"
   git branch -M main
   git remote add origin https://github.com/w6150197/YOUR-NEW-REPO-NAME.git
   git push -u origin main
   ```

   Replace `YOUR-NEW-REPO-NAME` with the name you chose in step 1.

3. **Verify** — refresh your repo page on GitHub; all the files should now appear.

### Updating the repo later

After making changes:

```bash
git add .
git commit -m "Describe what you changed"
git push
```

---

## Notes

- This app was generated with Abacus AI Agent. The live/managed version uses an internal versioning and deploy pipeline; this GitHub copy is a standalone source snapshot you fully own.
- To build installable apps (Android APK/AAB or iOS TestFlight), use the Deploy options in the Abacus App pane, or build locally with Expo/EAS using your own Expo account.
---

## Mobile Web App (new, Dec 2026)

A no-install version of this assistant lives in [`mobile-web-app/`](mobile-web-app/) — a single HTML file that runs in any phone browser (nothing needs to be installed on HCC computers), with a step-by-step checklist, verified manufacturer manual pages, and an engineer escalation summary. Live demo via GitHub Pages: **https://w6150197.github.io/HCCTV_Assistant/**
