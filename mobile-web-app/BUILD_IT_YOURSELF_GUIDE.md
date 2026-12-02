# Build It Yourself — HCCTV Assistant as a Mobile App (No Abacus)
**Annette Bazan — HCCTV internship project — Dec 2, 2026**

## Why this way, in one paragraph

You can't download/install on HCC computers, and you don't want to depend on Abacus. So the app is a **mobile web app**: one single file, `index.html`, that runs in any phone's browser. No install on any HCC computer, no app store, no account, no server to pay for. On a phone you can **Add to Home Screen** and it opens full-screen like a real app — and once it has loaded once, it works offline in the studio. You build and edit it yourself: everything you would ever change lives in one clearly marked section at the top of the file.

The other routes, honestly:
- **Expo / React Native** (your GitHub version) = a true native app, but testing it means installing Expo Go and a build toolchain — heavier, and pointless if the goal is "staff can use it today."
- **Abacus** = someone else's platform, sign-in walls (we verified your link shows nothing to anyone not signed in), and you can't hand the file to an engineer.
- **This file** = yours, portable, and an engineer can read the whole knowledge base in 2 minutes.

## What you got

`index.html` — already working, already tested:
- Type a problem in your own words → matched to a category (audio, video, focus, recording, **plus a new one: Panasonic PTZ remote / pan-tilt**, built from your Step 8 manual report)
- Steps shown as a **checklist** — tick each check off as you do it
- **Verified manual pages only:** Sony p. 242 (audio level), Sony p. 657 (continuous recording), Panasonic pp. 14 / 65 / 148 (remote, Wireless Control ID, CSP mode). No invented pages.
- **"Still not working" button** → builds the escalation summary (equipment, problem, steps you ticked, manual pages checked) with a Copy button to hand to an engineer
- **Guardrail:** an off-topic question gets "I'm not confident which problem you mean" — never a guessed answer

Test results (Dec 2, run on the actual file): Sony blurry → focus ✓ · mic no sound → audio ✓ · Panasonic remote → PTZ ✓ · won't record → recording ✓ · "The weather is nice today" → refused ✓

## Build it yourself — step by step

### Step 1 — See it work (2 minutes)
Open `index.html` in any browser. Tap each of the 4 example buttons. Tick some steps, then tap **Still not working** and copy the summary. That's the whole user experience.

### Step 2 — Make it yours: edit the knowledge base
Open the file in any text editor. Near the top of the `<script>` section find:

```
/* EDIT HERE — HCCTV KNOWLEDGE BASE */
const KNOWLEDGE = { ... }
```

That block is the only part you need to touch. Each problem has `keywords` (words that trigger it) and `steps`. Try it: change one step's wording, save, reopen the file, ask that question again. You just edited your app — that's the skill.

### Step 3 — Put it on your phone
Easiest reliable way — **GitHub Pages, from your own GitHub (w6150197):**
1. In your `HCCTV_Assistant` repo, add this file as `index.html` (or in a folder called `mobile/`).
2. Repo → Settings → Pages → Source: Deploy from a branch → `main` → Save.
3. GitHub gives you a link like `https://w6150197.github.io/HCCTV_Assistant/` — open it on your phone.
4. iPhone: Share → **Add to Home Screen**. Android: ⋮ menu → **Add to Home screen**.
5. It now opens like an app, no browser bars.

Then make a **QR code** of that link (any free QR generator) and tape it in the studio: staff scan → assistant opens. Nothing installed on any HCC computer, ever.

### Step 4 — Test it like an engineer would
Run these and write down pass/fail — this is internship evidence:
1. The 4 example buttons (above)
2. One question in *different* words than the examples, e.g. "there's no picture on the screen"
3. One nonsense question — it must refuse
4. One full escalation: tick all steps → summary → copy → paste it somewhere to prove it worked

### Step 5 — Your next additions, in order
1. **Confirm the mic and monitor make/model** at HCCTV — the last 2 placeholders from your notebook's equipment database.
2. ~~**Premiere Pro category**~~ — **DONE Dec 2 (Step 10, merged into both the app and the notebook, tested).**
3. ~~**Network category**~~ — **DONE Dec 2 (Step 10, same merge, tested).**
4. Ask an engineer to **verify the steps** — that's what turns "general suggestions" into "HCCTV procedures," and it's a strong line for your internship report.

## How this connects to your notebook

Your Colab notebook (now with **Step 9** added — free-text chat merged with manual search, tested, with a real bug found and fixed: an off-topic question scored 0.28 and got a wrong audio answer, so Step 9 now also requires a real equipment/problem word) is your **research version**: Python, TF-IDF, full manuals. This phone file is your **deployment version**: same knowledge base, same guardrail, same escalation rule, in a form staff can actually open. Keeping those two in sync *is* the engineering story of this project.
