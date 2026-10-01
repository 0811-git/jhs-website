# Cyber Pixel Portfolio Implementation Plan

**Goal:** Rebuild 0811-git/jhs-website as an animated cyber pixel portfolio, preserving its real biography, two projects and nine photographs.
**Architecture:** React + Vite, existing profile data. New page composition and CSS; six official React Bits components in a dedicated directory. Motion preference centrally controls component mounting. Existing GitHub Pages workflow and base path remain.
**Tech Stack:** React 19, Vite 6, GSAP, Motion, OGL.

## Constraints
- Store all work and dependencies on D drive.
- Use six real React Bits effects with license and source attribution.
- Keep truthful personal content; no invented work, metrics or social accounts.
- Responsive from 320px, sticky navigation, keyboard photo viewer, dismissible project details, reduced motion and explicit animation switch.

## Tasks
- [ ] Add behavior checks for the new portfolio before implementation: mobile menu, project dialog, photo viewer keyboard navigation, motion preference and no horizontal overflow.
- [ ] Recompose src/App.jsx; create PixelScene.jsx and global.css with pixel skyline, green/purple palette, project and photo sections.
- [ ] Integrate DecryptedText, GlitchText, PixelCard, ClickSpark, AnimatedContent and AcidSquares; mount static alternatives when motion is disabled.
- [ ] Build and run browser checks at 320/390/768/1440px, inspect screenshots and console. Check reduced-motion mode.
- [ ] Commit verified changes, publish through the existing GitHub Pages workflow and check the live site.
