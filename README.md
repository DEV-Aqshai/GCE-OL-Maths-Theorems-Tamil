# கணிதம் — Sri Lankan GCE O/L Mathematics

Mobile-first Tamil / English / Tanglish learning cards for Grade 10–11. Static HTML/CSS/JS; deploy directly to Vercel.

## Deploy
Import this repository into Vercel. Framework preset: Other. Build command: none. Output directory: `.`.

## Run locally
Run `python -m http.server 8000` and open http://localhost:8000.

## Current implementation
- Responsive, vertically scrollable short-card interface.
- Grade 10 / Grade 11 filters, search, saved cards, learned progress and dark mode.
- Search reads Tamil, English and Tanglish aliases/keywords; transliteration coverage depends on each record's aliases.
- Offline shell caching on HTTPS/localhost.
- `data/units.json` maps the 32 Grade 10 and 25 Grade 11 chapter headings currently identified from course/textbook listings.
- `data/theorems.json` currently contains three Grade 11 Real Numbers candidate properties. All three are `NEEDS_REVIEW`, not verified.

## Content status — important
The current three records were derived from an English-medium Grade 11 Chapter 1 PDF linked through e-Thaksalawa, then translated into Tamil as candidates. They still require cross-checking against the exact Tamil-medium student textbook edition and its page numbering. The unit list is not proof that all theorems have been collected. Do not treat this repository as a complete theorem library yet.

## Research references
- Grade 10 Tamil e-Thaksalawa course: https://e-thaksalawa.moe.gov.lk/lcms/course/section.php?id=13204&lang=ta_lk
- Grade 11 Tamil e-Thaksalawa course: https://e-thaksalawa.moe.gov.lk/lcms/course/section.php?id=12773&lang=ta_lk
- NIE essential learning concepts: https://nie.lk/pdffiles/other/eGr10OM%20ELC.pdf
- Grade 11 Chapter 1 PDF currently used for candidate properties (English medium): https://e-thaksalawa.moe.gov.lk/lcms/pluginfile.php/42619/mod_resource/content/2/chap%201.pdf

## Verification standard
Every theorem/property needs the exact source textbook edition, chapter and page, accurate Tamil statement, proof/derivation where applicable, English and Tanglish search aliases, diagram/video scene and review status. Only source-cross-checked records can be marked `VERIFIED`.

## Engagement design principle
Use short explanations, meaningful progress feedback, optional review prompts and small knowledge checks. Avoid manipulative infinite loops, shame-based streaks, or pressure notifications; the goal is sustained understanding, not compulsive scrolling.
