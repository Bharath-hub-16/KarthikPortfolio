# Karthik E · Portfolio

A one-page portfolio built from the [Multi Agent Portfolio guide](https://striped-carriage-b4a.notion.site/Multi-Agent-Portfolio-43ca8b9a2ac6806f8e9fcb7c8954ce63?pvs=143) with Vite, plain HTML, CSS, JavaScript, GSAP, ScrollTrigger and Lenis. The browser runs the 101-layer sequence locally. It needs no API keys or external font requests.

## Run locally

Use Node.js 22.19 or a compatible newer version. Run the commands below in the project directory.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

## Controls

- Press **F** or select **Film mode** on desktop or tap the play button in the bottom bar on mobile to scroll automatically. Add `?film` to the URL for autoplay. Press **Escape** or interact with the page to resume manual scrolling.
- Use **Replay** in the progress bar or **Replay build** in Contact to start over.
- Search by project name, tool or description. Filters and search work together. Open a project for technical details and use **Escape** to close it.
- Drag the draft/live slider or use the arrow, Home and End keys. It sweeps once per build and yields immediately to input.
- Select a skill group to see the tools. Expand Journey rows to read the details.
- The page honors the operating system's reduced-motion setting. The URL option `?motion=reduce` also opens the static view, even on devices with motion enabled.

## Test and deploy

```sh
npm test
npm run build
npm run preview
```

Deploy the **contents** of `dist/` to the root of a static HTTPS site. The production ZIP already has that layout. The local preview uses port 4173 by default. The website includes a downloadable PDF with the original contact details. Review these before publishing. No deployment has been made.

## Content and maintenance

- `index.html` holds the introduction, contact links, education, experience, achievements and certification entries.
- `src/content.js` holds the project descriptions and skill groups. The role heading summarizes the résumé’s development and analytics work. The résumé does not give dates for individual projects.
- The two supplied direct GitHub links for `exercise-wellness-tracker` and `fsmad` returned HTTP 404 when checked. Project dialogs link to the public GitHub profile. Add a verified `repo` URL to a project in `src/content.js` to replace its profile link. LinkedIn blocked automated verification. The supplied profile address is retained.
- `src/projects.js` draws illustrative HTML previews using the documented project features. The miniature plots show the interface design. Only the résumé supplies numeric claims. The 90% accuracy is the fake account detection model's result.
- `src/agents.js` manages cursor assignments, selection frames, scroll thresholds and completion. `src/effects.js` handles lettering, type, counters and painting. The total comes from the rendered elements with `data-layer`.
- `public/Karthik-E-Resume.pdf` is a byte-for-byte copy of the supplied document. Replace this file to update both download controls.
- `public/third-party-notices.txt` accompanies the locally bundled fonts and libraries.

## Portrait

The built-in image generation tool illustrated the supplied photograph and returned a transparent cutout. This avoided a separate solid-background removal pass. Sharp encoded the cutout as `public/portrait.webp`. The browser applies a pencil filter to this same image and reveals the color artwork with a canvas brush so the face stays aligned. The photo and intermediate files are excluded from both ZIPs.

### Image prompt

Create a single square 1:1 asset for a dark developer portfolio. Use the attached photograph as the identity source and edit target. A striking realistic illustrated head-and-shoulders portrait of the EXACT same young man as in the supplied photograph, in a plain black crew-neck T-shirt. His face, natural brown skin tone, unretouched features, tousled voluminous black wavy hair with stray locks, facial proportions, moustache and short beard and distinctive dark aviator sunglasses must match the source closely. No beautification, no narrowing the face. Head turned slightly in a three-quarter view towards the viewer's RIGHT, gazing just past the camera with a subtle confident small closed-mouth smile. Cinematic, dark and moody. Bright vivid vermilion red rim light outlines the viewer's LEFT side of his hair, cheek, ear, neck and shoulder. Restrict red to the outer edges. Soft warm neutral key across face from the right, readable details on dark side. Visible, beautifully hand-painted brush strokes with subtle graphite pencil hatching in the shadows, especially the folds of the black shirt and hair, high-end editorial digital oil painting, very detailed, human, realistic. Preserve the natural look of the face. Composition: centered, full head clearly visible with a small clear margin above the hair. Head and hair occupy about 56% of image height, shoulders and upper chest fill lower part and run off the bottom edge. Clean cutout with true transparent background so the red rim and hair stand out on charcoal. Remove all scenery. Nothing else, no words, captions, signature, objects, text, watermark or graphic shapes.
