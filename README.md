# கணிதம் — Sri Lankan GCE O/L Mathematics

Mobile-first Tamil / English / Tanglish learning cards for Grade 10–11. Static HTML/CSS/JS; deploy directly to Vercel.

## Deploy
Import this repository into Vercel. Framework preset: Other. Build command: none. Output directory: `.`.

## Run locally
Run `python -m http.server 8000` and open http://localhost:8000.

## Current state
- Mobile-first, scrollable short-card UI; grade filters, search, saved cards, learned progress and dark mode.
- Search checks Tamil, English and Tanglish alias fields/keywords. Tanglish coverage depends on aliases being populated per theorem.
- Offline shell caching over HTTPS/localhost.
- `data/units.json` is a chapter map derived from course listings, not a theorem inventory.
- `data/theorems.json` is intentionally empty. No theorem is marked verified yet.

## Research references
- Grade 10 Tamil e-Thaksalawa: https://e-thaksalawa.moe.gov.lk/lcms/course/section.php?id=13204&lang=ta_lk
- Grade 11 Tamil e-Thaksalawa: https://e-thaksalawa.moe.gov.lk/lcms/course/section.php?id=12773&lang=ta_lk
- NIE essential learning concepts: https://nie.lk/pdffiles/other/eGr10OM%20ELC.pdf
- Grade 11 chapter 1 resource linked from e-Thaksalawa: https://e-thaksalawa.moe.gov.lk/lcms/pluginfile.php/42619/mod_resource/content/2/chap%201.pdf

## Verification policy
Each theorem needs the exact textbook edition, chapter and page, Tamil statement, proof/derivation where applicable, search aliases, and review status. Only cross-checked entries can be VERIFIED. Do not infer theorem statements from chapter titles.
