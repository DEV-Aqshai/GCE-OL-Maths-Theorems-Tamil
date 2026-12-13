# கணிதம் — GCE O/L Tamil Shorts Learning Platform

A mobile-first, Tamil-medium Sri Lankan GCE O/L mathematics learning platform built with HTML5, CSS and vanilla JavaScript.

## Product direction
A structured short-video learning experience: units → multiple short lessons per unit → scene-based theorem explanations, mathematical visuals and Tamil narration when a Tamil browser voice is available.

## Run locally
```bash
python -m http.server 8000
```
Open http://localhost:8000.

## Deploy to Vercel
Import this repository. Framework preset: Other. Build command: none. Output directory: `.`.

## Current implementation
- Swiss/editorial visual language using Persian Navy (#172B4D), Warm Ivory (#F4F1E8), and Vermilion (#E66B45).
- Grade 10 and Grade 11 unit directory (57 unit headings currently present in `data/units.json`).
- Unit-based short lesson feed.
- Portrait 9:14 lesson player with scene sequencing, timeline, pause/resume, previous/next, playback speed and optional Tamil SpeechSynthesis.
- JSON-driven visual scenes (text, equation, number and SVG diagrams).
- Bookmarks, learned progress, theme preference and offline shell caching.
- No backend or AI API required for existing lessons.

## Content integrity — read before claiming completion
The repository currently contains 57 unit headings but only three candidate lessons, all for Grade 11 Unit 1 (Real Numbers). All three remain `NEEDS_REVIEW`. They were adapted from an English-medium e-Thaksalawa chapter PDF and have not yet been cross-checked against the exact Tamil-medium student textbook edition.

This release is a working platform foundation, NOT a complete theorem/video collection. The other 56 units do not yet have source-verified videos. The app deliberately displays missing content as pending instead of generating invented theorem lessons.

## Content workflow
1. Obtain the official Grade 10 and Grade 11 Tamil-medium textbooks and relevant teacher guides.
2. Inventory each unit and every theorem/property/result.
3. Create multiple short JSON lessons per unit where a theorem needs separate statement, diagram, proof, worked-example or recap videos.
4. Attach exact textbook edition, chapter and page references.
5. Have each Tamil statement, proof and diagram reviewed.
6. Change a lesson to `VERIFIED` only after source cross-checking.
7. Run the coverage audit before reporting completion.

## Data
- `data/units.json`: chapter/unit map.
- `data/shorts.json`: short-video lesson JSON.
- `data/coverage.json`: honest current coverage state.

## Accessibility and reliability
- Keyboard-operable lesson cards and player controls.
- Reduced-motion support.
- Tamil narration is optional and requires a Tamil voice installed in the browser/OS; captions remain available.
- No MP4 export is claimed by this version. The player is an in-browser JSON-driven lesson renderer.
