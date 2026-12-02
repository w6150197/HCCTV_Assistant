# HCCTV Troubleshooting Assistant — Mobile Web App

A single-file mobile web app built by Annette Bazan for her HCCTV internship.
Staff open it on their phones, describe a problem in their own words, get a
step-by-step checklist grounded in the manufacturer manuals, and — if it still
isn't fixed — generate a clean escalation summary for an engineer.

Why a single file: nothing can be installed on HCC computers, so the app runs
in any phone browser and can be added to a home screen like a native app.

## Demo
Served with GitHub Pages from the identical copy in `/docs`:
**https://w6150197.github.io/HCCTV_Assistant/**

## What's inside
- `index.html` — the app (7 categories: audio, video, focus, recording,
  Panasonic PTZ remote, Premiere Pro, network). The knowledge base lives in
  one clearly marked `EDIT HERE` block at the top of the file.
- `HCCTV_Troubleshooting_Assistant_Step10.ipynb` — the Colab research version:
  TF-IDF matching, equipment database, and the full Sony (682 pp.) and
  Panasonic (198 pp.) manuals with page-cited search.
- `BUILD_IT_YOURSELF_GUIDE.md` — how it was built, step by step.
- `WHAT_TO_FEED_IT.md` — what information to add next to make it more functional.

Colors: Houston City College royal blue + eagle gold.
Note: steps are general troubleshooting suggestions, not yet verified
HCCTV procedures — engineer verification is the next step.
