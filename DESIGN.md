# Navora

## Current implementation

This section supersedes the historical explorations below. Navora is a research tool (Operate) with college profiles (Read). Preserve its self-hosted DM Sans/Fraunces identity, tulip and Booboo artwork. Use slate text on cool white, lavender for selection and mentor surfaces, and pale sky blue in the filter glass. Body text stays readable; data uses tabular numerals. Controls are at least 44px high. Search and filters retain native keyboard behavior. Mobile navigation collapses into an explicit Menu button with Escape support. Content remains visible without decorative animation.

The reference-to-implementation record and verification scope live in [design-reference-audit.md](research/design-reference-audit.md). Shared directory and profile rules live in `design-polish.css`; navigation and extra filter labels live in `design-interactions.mjs`. No third-party component source or artwork is copied by this pass. The React libraries inform native HTML/CSS equivalents because this project uses ES modules without React.

Direction selected under the user's instruction to choose a distinctive design.

- Audience: international undergraduate applicants researching US liberal arts colleges.
- Identity: an editorial admissions field guide, led by the actual comparison data.
- Palette: white and cool pale green surfaces, dark forest ink, deep green actions, muted ochre for review notices.
- Typography: Georgia for college and page headings evokes a printed academic guide; native sans serif keeps dates and forms compact and legible. No font downloads.
- Layout: wide left-aligned title with an adjacent research note; a persistent filter column and tabular college index. Different funding view uses open horizontal summaries, not a marketing feature grid.
- Motif: fine horizontal rules and book-like serif titles distinguish the directory and separate records.
- Spacing: generous title area, restrained dense data rows, 44px minimum controls.
- Motion: focus, hover and short dialog transitions only; respect reduced motion.
- Dials: ENERGY 2 / RHYTHM 2 / MOTION 1.
- Graphic revision requested by the user: an original vector college courtyard gives the hero a recognizable academic setting. It is explicitly an illustration, not a photograph of any listed college.
- Enhanced palette: forest-green controls and green index framing; terracotta on the wordmark and heading underline; lavender in the illustration and reading guide. These locate brand, action and explanation without coloring every data row.
- Graphics effects: a small hover lift on the courtyard and an accent underline on the primary heading. No perpetual animation; reduced-motion preference disables transitions.
- Status labels: only for the real differences between cycle evidence and unresolved source notes.
- Theme: a fixed light reading surface supports long comparisons and printable tables.

Ponytail: static site, native controls and dialog, no dependencies or backend. Local shortlist has a one-browser ceiling; add account storage only if cross-device sync is requested.

Primary palette: lavender (#AD8DD4), deep violet (#695094), plum ink (#302442), warm ivory (#FFFDFA). Sage and peach accents stay within the campus illustration.

Identity: Original SVG tulip with three pointed petals, two ascending leaves and a central stem. Original path-drawn lowercase wordmark. Both are editable vectors without external icon or font dependencies.

## Second edition
References: Dribbble Web UI collection; Phenomenon Studio’s Elyse Residence and HopeRise designs for visual hierarchy, editorial spacing and warm framing; Pentagram’s New School identity for a cohesive type-led system. No reference artwork was reused.

Typography: self-hosted Fraunces (display and italic) and DM Sans (body and semibold), with their OFL licenses. These are licensed typefaces, not bespoke fonts. Navora’s logo lettering and tulip monogram are original SVG paths.
Motion: one-time entrances, arrow and nav interactions, table updates, modal entrance, and once-only scroll reveals. Reduced-motion preferences disable all decorative animation and smooth scrolling.
Credit: Developed by Hasan Nawaz Shahzer. Designed by Rawha.

## Liquid-glass edition
Original generated 3D lavender tulip artwork is stored locally as navora-tulip-3d.png. The header and favicon use the same artwork. Three original isometric SVG illustrations represent college discovery, deadlines and funding. Frosted navigation, layered hero notes, curved glass disc, soft radial light and hover depth create a consistent material system. Background effects surround opaque table content. Motion and transparency preferences have fallbacks.

## Soft botanical refinement
Filter panel uses lavender/blush backlighting, translucent borders, inset highlights and 24px backdrop blur. Native search/select controls keep keyboard behavior and visible focus states. Transparency and motion preferences have opaque/static fallbacks. Original botanical line art adds detail without obscuring the directory. Generic aspirational phrases were replaced by plain labels for colleges, deadlines and funding.

## Stronger glass and phone layout
More defined inner/outer glass edges, lavender/blush backlighting, 18px blur and increased saturation on filters. Grouped fields use full-width dropdowns, 16px input text and a full-width reset button on phones. Small-screen navigation uses four equal columns. Decorative orbits shrink below 350px to remain within the page. Motion uses short eased transitions with reduced-motion fallbacks.
# Reference synthesis

Navora uses the linked design repositories as a small, coherent vocabulary rather than importing every library at once: Taste/Impeccable for editorial hierarchy and restraint; UI UX Pro Max and Awesome Design MD for accessible states and responsive spacing; React Bits/Magic UI for restrained motion; shadcn-style controls for predictable focus and keyboard behavior; Tailark/Website Designs for responsive composition; and Design Resources for Developers for asset/licensing hygiene. The implementation stays dependency-free so the directory remains fast on GitHub Pages. Every visual effect has a reduced-motion/transparency fallback, and the filter panel is the primary glass surface instead of making the whole page noisy.
