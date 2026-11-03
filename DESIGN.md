---
name: JDLSantos
description: A personal product studio with an expressive illustrated portrait and generous editorial reading.
colors:
  canvas: "#f5f5f0"
  surface: "#eaece6"
  surface-raised: "#ffffff"
  ink: "#20241f"
  muted: "#5c645b"
  accent: "#214fe5"
  on-accent: "#ffffff"
  accent-soft: "#e3e9fb"
  focus: "#214fe5"
  success: "#276846"
  danger: "#b22938"
  media-campus: "#dfe7f6"
  media-lily: "#e4ebe3"
  media-api: "#18283b"
  media-web: "#e1eaf0"
  footer: "#dfe6db"
  dark-canvas: "#181d19"
  dark-surface: "#252d26"
  dark-surface-raised: "#303a31"
  dark-ink: "#f0f2e9"
  dark-muted: "#b1bbae"
  dark-accent: "#a6bdff"
  dark-on-accent: "#17264b"
  dark-accent-soft: "#2e3c5c"
  dark-focus: "#b9cbff"
  dark-success: "#9cdbac"
  dark-danger: "#ffadb1"
  dark-media-campus: "#303c4d"
  dark-media-lily: "#303e32"
  dark-media-web: "#293b46"
  dark-footer: "#27332a"
typography:
  display:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "clamp(3rem, 6.8vw, 6rem)"
    fontWeight: 550
    lineHeight: 0.99
    letterSpacing: "-.04em"
  headline:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "clamp(2rem, 4.5vw, 4rem)"
    fontWeight: 550
    lineHeight: 1.06
    letterSpacing: "-.035em"
  title:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "1.5rem"
    fontWeight: 550
    lineHeight: 1.2
    letterSpacing: "-.02em"
  lead:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "clamp(1.25rem, 2vw, 1.6rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-.015em"
  body:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: ".875rem"
    fontWeight: 400
    lineHeight: 1.55
  action:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.55
rounded:
  control: ".5rem"
  media: "1rem"
  circle: "50%"
spacing:
  "1": ".25rem"
  "2": ".5rem"
  "3": ".75rem"
  "4": "1rem"
  "6": "1.5rem"
  "8": "2rem"
  "12": "3rem"
  "16": "4rem"
  "24": "6rem"
  "32": "8rem"
  gutter: "clamp(1.25rem, 4vw, 4rem)"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "1rem 1.4rem"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "1rem 1.4rem"
  button-text:
    textColor: "{colors.accent}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "1rem 0"
  input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: ".9rem 1rem"
    width: "100%"
  filter:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: ".75rem 1.2rem"
  filter-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.control}"
    padding: ".75rem 1.2rem"
  project-media:
    backgroundColor: "{colors.media-web}"
    rounded: "{rounded.media}"
  contact-form:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.media}"
    padding: "{spacing.8}"
  icon-control:
    textColor: "{colors.ink}"
    rounded: "{rounded.circle}"
    height: "44px"
    width: "44px"
---

# Design System: JDLSantos

## Overview

**Creative North Star: "The Personal Product Studio"**

The studio combines an approachable illustrated portrait with large, legible presentations of real software. Warm neutral fields, confident Archivo typography, and a clear blue accent give the interface an editorial rhythm without obscuring its practical purpose.

Personality lives in the portrait's expressions and small directional movements. Work remains readable and actionable before any animation runs. Both themes preserve the same hierarchy and semantic roles; case studies use a quieter reading density than the introductory surfaces.

**Key Characteristics:**
- Expressive illustrated identity alongside real product imagery.
- One variable type family with generous scale contrast.
- Flat tonal surfaces and restrained rounded geometry.
- Clear actions, visible focus, and motion that respects user preferences.

## Colors

Warm gray and green charcoal form the neutral world; cobalt becomes soft periwinkle in the dark theme.

### Primary

- **Cobalt / Periwinkle:** `accent` / `dark-accent` identify primary actions, interactive emphasis, selected text, and the wordmark dot. `on-accent` supplies the corresponding button and selection foreground.
- **Soft Blue:** `accent-soft` and its dark counterpart hold the illustrated portrait. `focus` is the dedicated keyboard outline role, including its brighter dark-theme value.

### Secondary

- **Success Green / Error Red:** `success` and `danger`, with dark counterparts, communicate form outcomes. These are functional state colors, rather than additional brand accents.
- **Product Grounds:** `media-campus`, `media-lily`, `media-api`, and `media-web` distinguish project imagery. The API ground is intentionally shared by both themes; the other media roles have dark counterparts.

### Neutral

- **Warm Canvas:** `canvas` is the page and field background. **Quiet Surface:** `surface` separates approach sections, form containers, and secondary actions. **Raised Surface:** `surface-raised` provides the portrait greeting and project-open control; it does not imply a shadow.
- **Charcoal Ink / Light Ink:** `ink` is the primary reading and icon color. `muted` supports descriptions, metadata, and placeholders. Inverted controls pair ink with canvas.
- **Sage Footer:** `footer` closes the site with a separate tonal field. Every neutral has a corresponding dark-theme role.

**The Role Continuity Rule.** Theme changes replace role values, not the meaning or hierarchy of components. Use the semantic CSS properties rather than hard-coding the light palette into new surfaces.

## Typography

**Display Font:** Archivo Variable, with sans-serif fallback.
**Body Font:** Archivo Variable, with sans-serif fallback. The family is self-hosted through `@fontsource-variable/archivo`.

**Character:** A single, direct sans-serif voice spans expressive introductions and technical reading. Variable medium headings, tight negative tracking, and balanced wrapping provide contrast without a second display face.

### Hierarchy

- **Display:** The frontmatter `display` role is the default page heading. Mobile replaces its size with `clamp(2.75rem, 11vw, 4.5rem)`.
- **Headline:** The `headline` role governs section headings; contextual section and case headings use smaller fluid ranges from the stylesheet.
- **Title:** The `title` role is the base subsection heading. Project titles use a fluid `clamp(1.4rem, 2.3vw, 2rem)` size.
- **Lead:** The `lead` role introduces sections and cases; each introduction has a deliberate reading width rather than spanning the container.
- **Body:** The `body` role is the default reading text. Long about-page prose is bounded to 65ch; case content uses a roomier line height (1.7).
- **Label:** The `label` role supports compact metadata, specialties, and form status. Field labels and navigation retain sentence case.
- **Action:** The `action` role is the medium-weight action label. The wordmark is a separate compact signature (750 weight), not a general heading style.

**The One Voice Rule.** Keep Archivo as the interface and display family. Use monospace only for code within case-study content.

## Layout

The shared container is centered and capped at 1280px, with the fluid `gutter` applied on both sides. The quarter-rem spacing vocabulary in the frontmatter supplies local gaps through large editorial intervals; sections generally use the `32` step. At 700px and below that step becomes 5rem.

The desktop introduction places copy and portrait in an asymmetric two-column composition. Projects use two columns, with selected featured work spanning the grid; captions stay outside the image field. Longer stories use paired heading/content columns, and case reading uses a sticky side index beside the article. These are surface patterns, not requirements for every new page.

At 1000px and below, major gaps tighten and the case index narrows. At 700px and below, the hero, project grid, contact layout, and story pairs become single-column; navigation becomes a full-screen dialog. The case index becomes a wrapping set of links above the article. Phone compositions and media aspect ratios adapt to preserve useful image size. A 1500px minimum-width adjustment adds top space to the introduction.

## Elevation & Depth

The system uses no box-shadow vocabulary. Depth comes from contrasting tonal fields, clipped media, image composition, and the portrait's expressive silhouette. Media lift and rotate slightly in response to interaction; their resting surfaces remain flat. Focus is a solid two-pixel role-colored outline with a five-pixel offset, reduced to two pixels for fields.

**The Flat Studio Rule.** Separate surfaces by tone, scale, and spacing. Do not introduce ornamental shadows to manufacture hierarchy.

## Shapes

Controls use the `control` radius; image stages and larger containers use `media`. Circular icon targets and invitation links form the third shape family. The portrait is distinctive: an arched top (48% corners) meets the standard media corners at the bottom. Project screenshots may sit at a slight resting angle within a clipped rectangular field.

Borders are sparse. Inputs reserve a transparent one-pixel border and rely on surface contrast plus focus treatment; content tables use quiet surface-colored dividers. Keep SVG arrows and line icons consistent with the thin current-color treatment.

## Components

### Buttons

Clear, medium-weight actions with space between their text and diagonal arrow. Primary uses accent/on-accent; secondary uses surface/ink; text actions remove horizontal padding and retain accent text. The standard action has a minimum height of 54px. Hover moves its SVG arrow slightly up and right; active presses scale to .98. Disabled action links fade to .55; submitting form buttons fade to .6 and show their loading label. All keep visible keyboard focus.

### Chips

Project filters are flat action chips with the control radius and a minimum height of 46px. Unselected filters are transparent, hover uses surface, and selected filters invert ink/canvas. Preserve `aria-pressed`, visible result feedback, and the URL-backed selection state.

### Cards / Containers

Project previews are large media fields with separate text captions, rather than a nested box around image and copy. Product-specific backgrounds support the real screenshots. The project-open affordance is a small circle in the raised-surface role. Hover straightens and slightly enlarges cover imagery; keyboard focus receives the same cover response. Contact and case-note containers use quiet surface fills and the media radius, with spacing from the shared scale.

### Inputs / Fields

Visible sentence-case labels sit above canvas-filled controls on the surface form panel. Inputs have the control radius, full width, and a minimum height of 52px. The textarea starts at 150px and resizes vertically. Placeholder color is muted; caret and focus use dedicated accent roles. Form outcomes combine readable status text with success/danger color in a polite live region. Pending submission disables the button and marks the form busy.

### Navigation

The header is spacious (104px desktop, 80px mobile), with a compact wordmark, ordinary text links, and circular 44px controls. Current-page and hovered links become accent-colored. Mobile replaces the link row with a full-screen native dialog, large text links, a clear close control, and the direct email destination. Preserve accessible labels, current-page state, and expanded state.

### Expressive portrait

**Pinned character style:** Keep the soft, clearly illustrated 3D avatar language of the original portrait: expressive brown eyes, a small closed-mouth smile, smooth skin and modeled curly hair. The owner's photographs guide likeness and proportions. Do not turn this into a photographic face, scan aesthetic or skin-texture study. This preference was confirmed by the owner after reviewing the previous reconstruction.

The owner reattached the illustration represented by `public/assets/portrait-jose.webp` as the current visual reference. Preserve its proportions through silhouette and facial landmark registration, rather than generating a different character. Keep its baked soft shading using unlit materials; avoid a second lighting pass. Project only onto front-visible geometry so the beard cannot be duplicated on the neck during turns. The full face and jaw move rigidly, with the blend confined below the jaw into the neck and shirt.

The avatar is reconstructed as volumetric glTF geometry. Complementary owner-provided facial photos guide the current frontal reference: short curls and faded sides, a trimmed beard, a softly tapered jaw, moderate cheeks and ears close to the head. Keep a natural medium-stocky build and consistent eyes through centered facial appearance and balanced lighting. A lazy Three.js canvas progressively replaces the still image. The head follows the pointer on desktop and viewport position during touch scrolling through quaternion interpolation. A Body → Neck → Head chain shares the turn 35%/65% across two cervical pivots, with progressive skin weights through the neck and upper shirt collar; lower torso and outer shoulder anchors remain stable. No directional frame swapping or billboard tilt is used. The detached greeting arm was removed after visual review; the stage is a noninteractive image region.

Keep the arched soft-blue stage, intrinsic reserved space and accessible image region. The source illustration stays visible while loading or if WebGL fails. Reduced motion keeps a front-facing still model . Render only while the visible document and changing state require it; dispose GPU resources on navigation. Do not add permanent idle loops or shadows/postprocessing to this scene.

The home introduction identifies Jose by name, profession, location and web/mobile/backend focus. Contact, LinkedIn and GitHub are grouped together. The secondary row pairs project navigation with the reusable Descargar CV control. Model provenance, local reconstruction commands and fidelity limits are documented in docs/avatar-3d.md.

### Footer invitation

A large editorial invitation and circular inverted arrow lead into compact contact links and identity text. Hover changes the invitation circle to the accent pairing and rotates it. The footer's sage field supplies closure without a border or decorative shadow.

## Do's and Don'ts

### Do:

- **Do** use semantic theme roles for every new shared surface and interactive state.
- **Do** preserve generous reading space, real project imagery, and captions outside project media.
- **Do** retain SVG icon geometry, visible focus, useful target sizes, and text-based status feedback.
- **Do** retain cursor tracking on desktop, scroll-driven head motion on touch screens, and a static front-facing pose for reduced motion.

### Don't:

- **Don't** describe the illustrated portrait or its generated expression as a photograph.
- **Don't** add decorative shadows to the flat tonal surface system.
- **Don't** replace the Archivo interface voice or use character glyphs as interface icons.
- **Don't** make essential navigation, content, or actions depend on hover or an entrance animation.
