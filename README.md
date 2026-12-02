# FIGURA — 3D Investor Experience

A cinematic, continuous 3D walkthrough of FIGURA built from `FIGURA_Investor_Pitch_Final_11_Slides.pptx`.

**Live link:** https://dhruv8091.github.io/figura-3d-experience/

## Presenting

Open the live link above, or download **`index.html`** from this repo and open it in Chrome or Edge. It is one self-contained file, so it works offline with no install. Press **F** for fullscreen.

| Action | Keys / clicker |
|---|---|
| Next stop | → ↓ Space Enter **PageDown** (presentation clickers send PageDown) |
| Previous stop | ← ↑ Backspace **PageUp** |
| Aerial overview (click a room to fly there) | **M** (or Esc while in overview) |
| Jump to a room | 1–8 |
| First / last stop | Home / End |
| Autoplay (9 s per stop) | **A** |
| Hide the interface | **H** |
| Quality: High / Balanced / Performance | **Q** |
| Fullscreen | **F** |
| FPS overlay | P |

You can also click any segment of the progress bar to fly straight to that stop. If the frame rate drops below about 32 fps in the first few seconds, quality switches to Performance automatically.

## Tour (19 stops, all 11 slides covered)

| # | Environment | Content (slide) |
|---|---|---|
| 1 | Entrance plaza | Title, tagline, 2027 expansion pitch (1) |
| 2 | Reception | Who we are / purpose (2) |
| 3–4 | Boardroom | Vision & mission (2), organisation & operating model (3) |
| 5–6 | Design & development lab | Services, sample targets, folding prototype (4, 7, 8) |
| 7–8 | Manufacturing line | Production stages, quality inspection (<3% defect target) (6, 8) |
| 9–10 | Packaging & dispatch | 95% on-time target, inventory (8, 10); supplier strategy (6) |
| 11–14 | Showroom | Products & services, Signature / Bespoke collections, customer personas (4, 5) |
| 15–18 | Boardroom | Growth strategy (7), departmental goals (8), financial waterfall (9), investment ask (10) |
| 19 | Entrance plaza | Thank you / Questions & discussion (11) |

## Notes on content

- All copy and figures come from the deck. Financials are labelled as the deck's illustrative base case, and personas are labelled illustrative.
- The **manufacturing line is shown as a FIGURA facility, as requested**, and is tagged *Concept visualisation*. Note that slides 3, 6 and 10 (kept verbatim) describe production as outsourced to partners ("without heavy factory investment").
- Stage names on the line (board cutting, wrapping, foil stamping, assembly) are a generic conceptual depiction of luxury-box production, not a claim about FIGURA's actual process.
- The 3D products are stylised models based on the four concept renders, which are shown framed in the showroom.

## Rebuilding

```
npm install
node build.mjs        # writes dist/FIGURA_3D_Experience.html
node serve.mjs        # optional local preview on http://localhost:5173
```

Source: `src/main.js` (camera director, tour, HUD), `src/world.js` (architecture, rooms, props), `src/content.js` (all on-screen copy), `src/panels.js` (display system). Built with three.js r170.
