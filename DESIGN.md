---
name: JDLSantos
description: An atmospheric personal studio: illustrated identity, mint accents, and clear presentations of real software.
colors:
  canvas: "#f3f7f5"
  surface: "#e6eeea"
  surface-raised: "#ffffff"
  ink: "#152825"
  muted: "#50645f"
  accent: "#11695c"
  on-accent: "#ffffff"
  accent-soft: "#d9ece5"
  focus: "#11695c"
  success: "#276846"
  danger: "#b22938"
  media-campus: "#dfe7f6"
  media-lily: "#e4ebe3"
  media-api: "#18283b"
  media-web: "#e1eaf0"
  footer: "#dce9e3"
  dark-canvas: "#090f11"
  dark-surface: "#142123"
  dark-surface-raised: "#203335"
  dark-ink: "#eff6f2"
  dark-muted: "#a8bdb7"
  dark-accent: "#82dfc4"
  dark-on-accent: "#0b2923"
  dark-accent-soft: "#193d35"
  dark-focus: "#a5f3d9"
  dark-success: "#9cdbac"
  dark-danger: "#ffadb1"
  dark-media-campus: "#1b303d"
  dark-media-lily: "#243d34"
  dark-media-web: "#1b333f"
  dark-footer: "#102023"
  ambient-left: "rgb(52 169 146 / .12)"
  ambient-right: "rgb(83 123 194 / .12)"
  portrait-glow: "rgb(70 156 154 / .18)"
  dark-ambient-left: "rgb(35 159 136 / .18)"
  dark-ambient-right: "rgb(64 101 187 / .18)"
  dark-portrait-glow: "rgb(59 138 150 / .24)"
  brand-logo-ground: "#ffffff"
  timeline-track: "#c1d3cb"
  timeline-blue: "#326ab0"
  timeline-glow: "rgb(17 105 92 / .24)"
  dark-timeline-track: "#294743"
  dark-timeline-blue: "#6a9ceb"
  dark-timeline-glow: "rgb(100 219 193 / .65)"
typography:
  display:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "clamp(3rem, 6.8vw, 6rem)"
    fontWeight: 550
    lineHeight: 0.99
    letterSpacing: "-.04em"
  hero-name:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "clamp(3.5rem, 6.8vw, 6rem)"
    fontWeight: 600
    lineHeight: 0.99
    letterSpacing: "-.04em"
  hero-name-tablet:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "clamp(3rem, 7vw, 5rem)"
    fontWeight: 600
    lineHeight: 0.99
    letterSpacing: "-.04em"
  hero-name-mobile:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "clamp(2.75rem, 11.6vw, 3.5rem)"
    fontWeight: 600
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
  action-compact:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: ".9375rem"
    fontWeight: 500
    lineHeight: 1.55
  journey-title:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "clamp(1.3rem, 2vw, 1.75rem)"
    fontWeight: 550
    lineHeight: 1.2
    letterSpacing: "-.02em"
  journey-heading:
    fontFamily: "'Archivo Variable', sans-serif"
    fontSize: "clamp(2rem, 3.6vw, 3.25rem)"
    fontWeight: 550
    lineHeight: 1.06
    letterSpacing: "-.035em"
  project-heading:
    fontFamily: "'Bricolage Grotesque Variable', 'Archivo Variable', sans-serif"
    fontSize: "clamp(3rem, 5.5vw, 5.5rem)"
    fontWeight: 650
    lineHeight: 1.03
    letterSpacing: "-.035em"
  project-heading-compact:
    fontFamily: "'Bricolage Grotesque Variable', 'Archivo Variable', sans-serif"
    fontSize: "clamp(3rem, 8vw, 4.5rem)"
    fontWeight: 650
    lineHeight: 1.03
    letterSpacing: "-.035em"
  project-dialog-heading:
    fontFamily: "'Bricolage Grotesque Variable', 'Archivo Variable', sans-serif"
    fontSize: "clamp(1.75rem, 3vw, 2.5rem)"
    fontWeight: 550
    lineHeight: 1.1
    letterSpacing: "-.025em"
rounded:
  control: ".5rem"
  media: "1rem"
  circle: "50%"
  project-plane: "24px"
  project-plane-mobile: "20px"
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
  project-layer:
    textColor: "{colors.accent}"
    rounded: "{rounded.project-plane}"
    height: "260px"
    width: "260px"
  project-dialog:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.media}"
    width: "min(960px, calc(100% - 40px))"
---

# Design System: JDLSantos

## Overview

**Creative North Star: "The Personal Product Studio"**

The studio combines the approved illustrated portrait with confident Archivo typography and clear presentations of real software. Bricolage Grotesque adds a distinct voice to the home project heading and project-dialog titles. A near-black blue-green canvas, mint actions and restrained teal/blue light at the page edges give the dark theme its atmosphere. The light theme carries the same palette through pale mineral neutrals and deep teal actions.

Personality lives in the portrait's expressions and small directional movements. Work remains readable and actionable before any animation runs. Both themes preserve the same hierarchy and semantic roles; case studies use a quieter reading density than the introductory surfaces.

**Key Characteristics:**
- Expressive illustrated identity alongside real product imagery.
- Archivo for the shared interface, with Bricolage Grotesque reserved for the home project heading and project-dialog titles.
- Flat tonal surfaces and restrained rounded geometry.
- Clear actions, visible focus, and motion that respects user preferences.

## Colors

Mineral neutrals and deep teal form the light theme; near-black blue-green and pale mint define the dark theme. Ambient gradients stay behind content and use reusable theme roles.

### Primary

- **Deep Teal / Mint:** `accent` / `dark-accent` identify primary actions, interactive emphasis, selected text, and the wordmark dot. `on-accent` supplies the corresponding button and selection foreground.
- **Soft Teal:** `accent-soft` and its dark counterpart support quiet interactive states. The portrait uses a transparent stage over the page atmosphere. `focus` is the dedicated keyboard outline role, including its brighter dark-theme value.

### Secondary

- **Success Green / Error Red:** `success` and `danger`, with dark counterparts, communicate form outcomes. These are functional state colors, rather than additional brand accents.
- **Product Grounds:** `media-campus`, `media-lily`, `media-api`, and `media-web` distinguish project imagery. The API ground is intentionally shared by both themes; the other media roles have dark counterparts.

### Neutral

- **Mineral Canvas:** `canvas` is the page and field background. **Quiet Surface:** `surface` separates approach sections, form containers, and secondary actions. **Raised Surface:** `surface-raised` provides project-open controls and interactive surfaces; it does not imply a shadow.
- **Charcoal Ink / Light Ink:** `ink` is the primary reading and icon color. `muted` supports descriptions, metadata, and placeholders. Inverted controls pair ink with canvas.
- **Tonal Footer:** `footer` closes the site with a separate tonal field. Every neutral has a corresponding dark-theme role.

**The Role Continuity Rule.** Theme changes replace role values, not the meaning or hierarchy of components. Use the semantic CSS properties rather than hard-coding the light palette into new surfaces.

## Typography

**Display Font:** Archivo Variable, with sans-serif fallback.
**Body Font:** Archivo Variable, with sans-serif fallback. The family is self-hosted through `@fontsource-variable/archivo`.
**Project Display Font:** Bricolage Grotesque Variable, with Archivo and sans-serif fallbacks; self-hosted through `@fontsource-variable/bricolage-grotesque`.

**Character:** Archivo supplies the direct voice for introductions, navigation, captions and technical reading. Bricolage Grotesque gives the main project heading and project-dialog titles a more expressive silhouette. Variable weights, tight negative tracking and balanced wrapping connect the two families.

### Hierarchy

- **Display:** The frontmatter `display` role is the default page heading. Mobile replaces its size with `clamp(2.75rem, 11vw, 4.5rem)`.
- **Headline:** The `headline` role governs section headings; contextual section and case headings use smaller fluid ranges from the stylesheet.
- **Title:** The `title` role is the base subsection heading. Project titles use a fluid `clamp(1.4rem, 2.3vw, 2rem)` size.
- **Lead:** The `lead` role introduces sections and cases; each introduction has a deliberate reading width rather than spanning the container.
- **Body:** The `body` role is the default reading text. Long about-page prose is bounded to 65ch; case content uses a roomier line height (1.7).
- **Label:** The `label` role supports compact metadata, specialties, and form status. Field labels and navigation retain sentence case.
- **Action:** The `action` role is the medium-weight action label. The wordmark is a separate compact signature (750 weight), not a general heading style.
- **Project Heading:** The `project-heading` role introduces the home project explorer; `project-heading-compact` replaces it at 900px and below. The two clipped line wrappers support the scroll reveal without hiding the default HTML.
- **Project Dialog Heading:** The `project-dialog-heading` role names the open project. Captions and stack labels retain Archivo.

**The Project Voice Rule.** Keep Archivo as the shared interface and default display family. Reserve Bricolage Grotesque for the home project heading and project-dialog titles. Use monospace only for code within case-study content.

## Layout

The shared container is centered and capped at 1280px, with the fluid `gutter` applied on both sides. The quarter-rem spacing vocabulary in the frontmatter supplies local gaps through large editorial intervals; sections generally use the `32` step. At 700px and below that step becomes 5rem.

The desktop introduction places copy and portrait in an asymmetric two-column composition. After the timeline and technology ribbon, home presents three projects as a single interactive stack of perspective planes. The desktop project section pairs personal context and an all-projects link with the explorer in a .8fr/1.2fr grid. Its public anchor is `#trabajo`; `#ideas` remains an alias. The separate `/projects` gallery retains its two-column ProjectPreview grid and captions outside the image field. Longer stories use paired heading/content columns, and case reading uses a sticky side index beside the article. These are surface patterns, not requirements for every new page.

At 1000px and below, major gaps tighten and the case index narrows. At 700px and below, the hero, project grid, contact layout, and story pairs become single-column; navigation becomes a full-screen dialog. The case index becomes a wrapping set of links above the article. Phone compositions and media aspect ratios adapt to preserve useful image size. A 1500px minimum-width adjustment adds top space to the introduction. On phones, the portrait comes first, followed by centered greeting/name text, the professional summary and a compact contact action. Header social links remain directly accessible. The desktop/tablet hero composition is preserved.

At 900px and below, the project section becomes a centered single column and its stage height changes from 480px to 430px. At 500px and below, the stage is 330px tall and the square planes shrink from 260px to 220px. Open project dialogs use media/copy columns above 700px and stack them below that breakpoint, with a 250px media field. Dialog width is capped by `project-dialog`; on phones it leaves 14px at each side. Height stays bounded by the dynamic viewport and content can scroll. Technology tiles measure 142 × 100px on desktop and 124 × 92px on phones. Without JavaScript or with reduced motion, the technology list wraps into a static set of tiles.

Global browser scrollbars use the active theme's canvas for the track and accent-soft for the thumb. The WebKit thumb is inset by a canvas-colored border and rounds to a pill; hover uses the theme accent. Firefox uses a thin scrollbar with the same semantic roles.

The project section stays in normal document flow without pinning. Its fluid padding and margins give the layered scene room between the timeline and approach sections. The technology ribbon sits in its own shared-width container before the project section. Reserve the browser scrollbar gutter; opening a project dialog locks page overflow while the dialog retains native scrolling.

## Elevation & Depth

The system uses no box-shadow vocabulary. Depth comes from contrasting tonal fields, clipped media, image composition, and the portrait's expressive silhouette. Edge gradients use `ambient-left` and `ambient-right`, preserving their original positions and colors. They move through a restrained 16s alternate cycle: scale 1 to .985/.97 and opacity 1 to .92, with ease-in-out timing. Animate their layer with transform and opacity, not the gradient stops. Pause it when hidden or below the initial ambient region; reduced motion keeps the original still background. `portrait-glow` gives the approved avatar a soft backdrop without a visible frame. A CSS alpha gradient fades only the lower part of the avatar stage into the actual page background, in either theme. These gradients were explicitly requested by the owner. Media lift and rotate slightly in response to interaction; their resting surfaces remain flat. Focus is a solid two-pixel role-colored outline with a five-pixel offset, reduced to two pixels for fields.

**The Flat Studio Rule.** Separate surfaces by tone, scale, and spacing. Do not introduce ornamental shadows to manufacture hierarchy.

The owner-requested technology cards are a localized gradient-glass treatment: a 135-degree blend of translucent `surface-raised` and `accent-soft`, with 12px backdrop blur and no shadow. An alpha mask fades the track at its left and right edges rather than painting a solid-color overlay. This treatment extends the existing theme roles; it does not introduce a new palette or a general glass surface style.

The home project stack adds literal perspective depth through transforms, not shadows. Planes mix canvas with transparency, an accent border and a selected accent-soft/canvas fill. A quiet `portrait-glow` radial field sits behind them. A modal dialog uses the raised surface, product-specific media grounds and a canvas-tinted backdrop with 12px blur; it does not introduce a new elevation color or shadow token.

## Shapes

Controls use the `control` radius; image stages and larger containers use `media`. Circular icon targets and invitation links form the third shape family. The portrait is unframed: its existing transparent silhouette stands directly on the page, with a feathered lower edge. Do not restore the former arched blue capsule. Project screenshots may sit at a slight resting angle within a clipped rectangular field.

Borders are sparse. Inputs reserve a transparent one-pixel border and rely on surface contrast plus focus treatment; content tables use quiet surface-colored dividers. Keep SVG arrows and line icons consistent with the thin current-color treatment.

Project planes use their dedicated `project-plane` radius, replaced by `project-plane-mobile` at 500px and below. These square scene elements remain a local project-explorer shape. Project dialogs use the existing media radius.

## Components

### Buttons

Clear, medium-weight actions with space between their text and diagonal arrow. Primary uses accent/on-accent; secondary uses surface/ink; text actions remove horizontal padding and retain accent text. The standard action has a minimum height of 54px. Hover moves its SVG arrow slightly up and right; active presses scale to .98. Disabled action links fade to .55; submitting form buttons fade to .6 and show their loading label. All keep visible keyboard focus.

### Chips

Project filters are flat action chips with the control radius and a minimum height of 46px. Unselected filters are transparent, hover uses surface, and selected filters invert ink/canvas. Preserve `aria-pressed`, visible result feedback, and the URL-backed selection state.

### Cards / Containers

The `/projects` gallery previews are large media fields with separate text captions, rather than a nested box around image and copy. Product-specific backgrounds support the real screenshots. The gallery's project-open affordance is a small circle in the raised-surface role. Hover straightens and slightly enlarges cover imagery; keyboard focus receives the same cover response. Contact and case-note containers use quiet surface fills and the media radius, with spacing from the shared scale.

### Home project explorer

The layered explorer is the main home project presentation. Campus UNAPEC, Agua Lily desktop and ERP API connect the owner's university, company and architecture experience with existing case studies. Campus uses two actual screen images, Agua Lily its existing desktop cover, and ERP a schematic database mark. Project names and SVG arrows identify each anchor plane. The active summary supplies the factual first-person description, technology icons and an explore link. An all-projects link sits beside the personal heading.

The scene rests at 54 degrees on X and -36 degrees on Z. JavaScript maintains 86px depth steps, or 70px at 500px and below, multiplied by the scroll-driven spread. Fine-pointer hover and keyboard focus select the summary and accent treatment without changing plane order. Hover adds a local 12px depth lift over .65s with power3.out; leaving restores the ranked depth. Universidad, Empresa and Arquitectura buttons, or opening a project, promote that plane to the front over .8s with power3.out. Each selection updates `aria-pressed` and the visible summary, whose text settles over .45s. Keep the project links and base scene usable without JavaScript: enhanced controls start hidden, the initial Campus summary is visible, and ordinary anchors lead directly to the cases.

Technology SVGs have screen-reader-only names and native title hints, with no individual chips. The current selections are React Native/Expo/TypeScript for Campus; React/Tauri/TypeScript/MySQL for Agua Lily; and Node.js/TypeScript/PostgreSQL/Prisma ORM/Docker for ERP. Expo and Prisma use monochrome Simple Icons variants. Preserve `project-{id}` shared transition names between the active preview or open dialog media and the gallery/case imagery, with only one owner of each name in the rendered scene.

With motion allowed, scroll from `top bottom` to `bottom top` rotates the orbit from -16 to 16 degrees on Y and moves it from 34px below to 24px above its base position, with 1s scrub smoothing. Plane spread moves .65 to 1.3 to .85 through the same passage. The two heading lines reveal from 45% below and .2 opacity, with .12s stagger and .8s scrub smoothing from `top 85%` to `top 28%`. Fine-pointer tilt uses 1.2s power3.out smoothing. A 9s signal loop and alternate aura breath run only while the section is visible, the document is visible and motion is allowed.

Reduced motion retains a static scene and immediate selection/dialog changes, skipping scroll movement, pointer tilt, reordering animation, summary entrance and decorative loops. Route cleanup disconnects the observer, kills dialog/plane/summary tweens, reverts the GSAP media context, closes the dialog and restores page overflow and transition-name ownership.

### Project detail dialog

Ordinary project-plane and active-summary activation opens the matching native modal dialog when enhanced; modified clicks retain normal link behavior. An unmodified primary mouse press on a plane opens immediately on pointerdown so the local lift cannot cancel a click; keyboard and touch retain normal click activation. Each dialog presents existing project imagery, its name and factual summary, accessible stack icons and a case-study link. The dialog heading uses Bricolage Grotesque; body and actions retain Archivo. Preserve the existing gallery and case-study destinations rather than inventing new project claims.

Opening measures the selected plane and animates the dialog card from that screen position: scale up from the source-relative size with X/Z rotation settling to zero over .8s power3.out; the backdrop fades over .65s. Closing returns toward the source with a .5s power2.inOut card animation and .4s backdrop fade. Reduced motion opens and closes immediately. Dialog media temporarily owns the project's shared transition name while open, avoiding a duplicate on its source preview.

Use native modal focus containment, accessible dialog titles and a 44px close control. Escape, backdrop clicks and the close button dismiss the dialog, then restore focus to the invoking control. Keep modal content scrollable through the native scroll container and its smooth-scroll exclusion. Route abort closes without returning focus into the departing page.

### Technology ribbon

Ten existing skill logos identify TypeScript, React, React Native, Expo, Node.js, PostgreSQL, Docker, Tauri, Astro and Git. Each glass tile pairs a decorative 28px logo with a visible name; a duplicate list is hidden from assistive technology. The enhanced track loops linearly over 48s and pauses offscreen, in a hidden document, on hover or on keyboard focus within the ribbon. The ribbon has no manual playback control.

Keep the edge fade transparent to the actual page. Reduced motion removes the mask and repeated list and shows a static wrapping list. Without JavaScript the original list also wraps and the duplicate stays hidden. The ribbon supports the work presentation without replacing the project evidence.

### Inputs / Fields

Visible sentence-case labels sit above canvas-filled controls on the surface form panel. Inputs have the control radius, full width, and a minimum height of 52px. The textarea starts at 150px and resizes vertically. Placeholder color is muted; caret and focus use dedicated accent roles. Form outcomes combine readable status text with success/danger color in a polite live region. Pending submission disables the button and marks the form busy.

### Navigation

The header is spacious (104px desktop, 80px mobile), with a compact wordmark, ordinary text links, and circular 44px controls. Current-page and hovered links become accent-colored. Mobile replaces the link row with a full-screen native dialog, large text links, a clear close control, and the direct email destination. Preserve accessible labels, current-page state, and expanded state. The skip link stays focusable but is clipped, transparent and one pixel wide while inactive; reveal its full contrasting control on keyboard focus. Do not hide its painted panel by translating it above the viewport, where Safari can extend fixed-layer colors into its browser chrome.

### Career and education timeline

The home places experience and education immediately after the hero. A chronological ordered list connects the Agua Lily stage, university completion and the current Qik role. The supplied employer/university logos are shown intact on the shared white `brand-logo-ground`; they are decorative beside organization headings.

The timeline uses `timeline-track`, `accent`, `timeline-blue` and `timeline-glow`. Its luminous line is a literal owner-requested neon treatment. A single bright segment follows the reader and a gradient fills the visited path. The segment grows vertically from 48px to 192px as progress increases and contracts on reverse scroll; its 4px width stays fixed. GSAP ScrollTrigger binds progress to the centers of the first/last milestones at 70% viewport height, with 0.45 s smoothing and reversible movement. Separate the hero and timeline by `clamp(7rem, 10vw, 10rem)` on larger screens and 96px on phones. The section introduction stays in place on desktop; phones use a compact single column. Text is always visible. Reduced motion shows the complete static line and removes the glow segment. Navigation disposes the animation and observer.

Lenis smooths mouse-wheel inertia and synchronizes ScrollTrigger updates. Touch scrolling stays native. Its requestAnimationFrame clock runs only during motion, excludes idle/hidden-tab time, and is disposed on route changes. Reduced motion disables inertia. Dialogs, textareas and code blocks retain native nested scrolling. Do not pin sections or replace normal document flow.

Content and source precedence are recorded in `docs/journey-sources.md`. Do not infer bank responsibilities, impact statistics or a graduation ceremony date. The university event records academic completion in December 2024.

### Initial home entrance

A single full-screen entrance disguises the initial portrait load with the existing jds. monogram, canvas and a restrained accent light. Keep both letters and punctuation still during waiting. A horizontal halo sits centered 24px beneath the monogram. Its line stays 2px high and 96–144px wide; only intensity and the vertical spread of its diffuse light change. Opacity breathes from .4 to .95 and the glow scales from .65 to 1.4 over 1.8s per direction, with continuous alternate easing. Fade its wrapper at readiness so its pulse is never reset while visible. The entry's existing ambient ellipse also changes scale and intensity slightly over 12s per direction. No progress bar or visible loading label. The status remains available to assistive technology. These animations pause in a hidden document and stop when the entry closes; reduced motion bypasses them. Do not extend the owner-requested 600ms minimum merely to show a full pulse cycle.

Once ready, the monogram travels from the center to the measured header lettering over 1050ms with power3.inOut easing. Both use 750 weight and -0.04em tracking for an exact transform-based handoff. The actual header lettering stays visually hidden until the screen releases; skipping or aborting restores it immediately. A viewport resize during the flight releases the sequence rather than landing at stale coordinates. An SVG aperture opens from the viewport center over 850ms, exposing the actual page. The portrait settles from 96% scale; greeting, name, summary and contact arrive in a compact 80ms stagger. Keep this as the focal sequence, coordinated with GSAP already in the project.

Wait for the avatar's first rendered WebGL frame and the fonts, while preserving a minimum 600ms entrance measured from the inline boot. Asset loading and this minimum run in parallel: a slow load receives no extra 600ms. Keep the 3200ms maximum wait before revealing the still fallback. The fixed entry uses 100dvh with vh/svh fallbacks, explicit full-size SVG and an opaque canvas during pending. Hide the header, main and footer with visibility only during pending so browser toolbar changes cannot expose underlying sections. Preserve their geometry for avatar loading; restore visibility before the aperture opens. Entrar ahora skips immediately, including the minimum. A separate 6000ms inline escape releases the page even if the application bundle fails. Normal HTML is visible without JavaScript. Reduced motion bypasses the screen and spatial entrance and explicitly restores page visibility. Internal navigation does not replay the full-screen sequence; route cleanup cancels both timers and restores all styles and interaction. Reserve the scrollbar gutter while the page is locked to avoid a horizontal shift.

### Expressive portrait

**Pinned character style:** Keep the soft, clearly illustrated 3D avatar language of the original portrait: expressive brown eyes, a small closed-mouth smile, smooth skin and modeled curly hair. The owner's photographs guide likeness and proportions. Do not turn this into a photographic face, scan aesthetic or skin-texture study. This preference was confirmed by the owner after reviewing the previous reconstruction.

The owner reattached the illustration represented by `public/assets/portrait-jose.webp` as the current visual reference. Preserve its proportions through silhouette and facial landmark registration, rather than generating a different character. Keep its baked soft shading using unlit materials; avoid a second lighting pass. Project only onto front-visible geometry so the beard cannot be duplicated on the neck during turns. The full face and jaw move rigidly, with the blend confined below the jaw into the neck and shirt.

The avatar is reconstructed as volumetric glTF geometry. Complementary owner-provided facial photos guide the current frontal reference: short curls and faded sides, a trimmed beard, a softly tapered jaw, moderate cheeks and ears close to the head. Keep a natural medium-stocky build and consistent eyes through centered facial appearance and balanced lighting. A lazy Three.js canvas progressively replaces the still image. The head follows the pointer on desktop and viewport position during touch scrolling through quaternion interpolation. A Body → Neck → Head chain shares the turn 35%/65% across two cervical pivots, with progressive skin weights through the neck and upper shirt collar; lower torso and outer shoulder anchors remain stable. No directional frame swapping or billboard tilt is used. The detached greeting arm was removed after visual review; the stage is a noninteractive image region.

Keep the unframed transparent stage, lower alpha fade, intrinsic reserved space and accessible image region. Do not modify the approved avatar geometry or texture during this portfolio redesign. The source illustration stays visible while loading or if WebGL fails. Reduced motion keeps a front-facing still model . Render only while the visible document and changing state require it; dispose GPU resources on navigation. Do not add permanent idle loops or shadows/postprocessing to this scene.

The home introduction identifies Jose by name, profession, country and web/mobile/backend focus. The greeting is a quieter part of the heading above the two-line name, with a mint period. Display the name as Jose De Los Santos. On phones the portrait precedes the text with a 24px gap before the greeting. Contact is the single hero action: an underlined text link, 1rem type and a 44px minimum touch target in every viewport. Preserve the tablet and desktop hero composition. GitHub and LinkedIn are 44px icon links in the shared header, with accessible names and new-tab semantics. Hablemos in the header and mobile menu has no arrow. Project navigation stays in the header; the hero has no project or CV row and no portrait captions. Model provenance, local reconstruction commands and fidelity limits are documented in docs/avatar-3d.md.

### Footer invitation

A large editorial invitation and circular inverted arrow lead into compact contact links and identity text. Hover changes the invitation circle to the accent pairing and rotates it. The footer's tonal field supplies closure without a border or decorative shadow.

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
