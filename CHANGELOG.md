# Changelog

All notable changes to @unbrn/ui will be documented in this file.

## [2.2.6] - 2026-12-25
### Features & Refinements
- **Modal Backdrop Dim**: Replaced the default `20px` backdrop blur on `Modal` and `DocsSearchModal` with a solid dimmed overlay (`rgba(0, 0, 0, 0.78)`) and changed the default `overlayBlur` prop from `'lg'` to `'none'` (explicit blur values still work).
- **Modal Shadow Removal**: Removed the `box-shadow` from `.unbrn-modal` and `.search-modal` for a cleaner, flatter appearance.

## [2.2.5] - 2026-12-16
### Features & Refinements
- **Accessibility & Keyboard Navigation**: Added a `:focus-visible` baseline in `base.css`, scoped hover/active lift effects to `Button`, and improved ARIA attributes, Escape handling, and keyboard/focus management across `Accordion`, `Action`, `Checkbox`, `ColorPicker`, `Dock`, `Dropzone`, `Modal`, `Select`, `Textarea`, and `Tooltip`.
- **Background Shader Optimization**: Updated `Arcade`, `LiquidChrome`, `LumenBeam`, and `SatinFlow` with `ResizeObserver`, off-screen `IntersectionObserver` pausing, `prefers-reduced-motion` support, and ref-based uniform updates to prevent WebGL reinitialization.
- **Toast & Dropzone Stability**: Added hover/focus pause-and-resume timers and memoized context in `Toast`, and stabilized nested drag-leave and file state tracking in `Dropzone`.
- **Color Utilities & Polish**: Added HSL/alpha hex parsing and memoized `parseColor`/`getAccentVariables` in `colors.ts`, added `"use client"` to `Alert`, and refined `Header` active link state in docs.

## [2.2.4] - 2026-12-12
### Features & Refinements
- **ButtonGroup Tab Indicator**: Replaced `hasInitializedRef` with a double-`requestAnimationFrame` guard before enabling indicator transitions (`canAnimateIndicator`) to prevent initial mount flicker, and tightened indicator transition timings (`0.16s` position/size, `0.14s` opacity) for snappier tab switching.

## [2.2.3] - 2026-12-09
### Features & Refinements
- **ButtonGroup Tab Indicator**: Disabled the initial mount transition on the active tab indicator so it snaps directly into place on first render instead of sliding in from the left.
- **Dropzone Drag Animation**: Unified `.unbrn-dropzone-dragging` with the hover icon lift, accent highlight, and glow animations, and removed the rotating conic-gradient border effect.
- **Docs Default Zoom**: Set the documentation site default zoom to 90% (`--page-zoom: 0.9`) with `--full-vh` and `--full-dvh` viewport height compensation.

## [2.2.2] - 2026-11-23
### Features & Refinements
- **Added Modal Component**: Introduced the `Modal` dialog component with numeric sizing (`1 | 2 | 3`), customizable header/body/footer structure, glass backdrop blur, keyboard ESC navigation, and animated entry.
- **Added Toast Notification System**: Introduced the `Toast` notification system (`ToastProvider`, `useToast`, `ToastContainer`) supporting multiple types (`info`, `success`, `warning`, `error`), positions, custom duration, and actions.
- **Input Stepper Controls**: Added stepper controls and numeric validation for `type="number"` inputs with `min`, `max`, `step`, and `hideControls` props.
- **ButtonGroup Accent Support**: Added `accentColor` support to `ButtonGroup` with animated indicator matching active button accents.
- **ColorPicker Boundary Collision Detection**: Improved popover positioning to detect container boundaries and viewport edges, automatically flipping or aligning.
- **Dropzone File List Toggle**: Added `showFileList` prop to `Dropzone` to allow optional suppression of the internal file preview list.
- **Badge & Switch Polish**: Adjusted `Badge` border-radius scales for cleaner proportions and removed legacy bloom keyframes in `Switch`.

## [2.2.1] - 2026-07-21
### Features & Refinements
- **Added AvatarGroup Component**: Introduced the `AvatarGroup` component to display overlapping avatar lists with a customizable `max` limit and responsive numeric sizing.

## [2.2.0] - 2026-07-20
### Features & Refinements
- **Added "Arcade" Background**: Introduced the `Arcade` background component, a customizable, retro-themed WebGL shader animation with interactive grid effects, speed, noise, and color tuning.

## [2.1.0] - 2026-07-02
### Features & Refinements
- **Numeric Sizing System Overhaul**: Converted all size properties across all UI components from string literals (`"sm"`, `"default"`, `"lg"`) to numeric values (`1 | 2 | 3` or `1 | 2 | 3 | 4 | 5` for Avatar) to simplify layouts and standardize theming:
  - 3-tier components (`Button`, `Input`, `Select`, `Checkbox`, `ColorPicker`, `Dock`, `Slider`, `Switch`) now support `size={1} | {2} | {3}`.
  - Sizing classes resolved correctly via local helper functions mapping numeric props to their responsive CSS values (e.g. `.size-sm`, `.unbrn-badge-sm`, etc.).
- **Smart Theme Variables (`base.css`)**: Enhanced core design system variables to dynamically calculate secondary backgrounds, borders, muted text, and translucent glass backdrop elements using CSS `color-mix()` relative to the base `--bg-main` and `--text-main` values. Custom accents default to match main text/bg automatically.
- **Cleaned Component Props**: Standardized the properties across all 18 UI components, docs site examples, consumer app, and Next.js arcade app to use clean, unprefixed props (e.g., refactoring `SelectOption` properties from `optionLabel`/`optionIcon` to `label`/`icon`).
- **Responsive ColorPicker Swatches**: Sized the ColorPicker preview swatch responsive to trigger button sizing (e.g., `14px` for size 1, `18px` for size 2, `22px` for size 3).
- **Removed Size 3 from Action & Badge Components**: Restricted size props of `Action` and `Badge` components to `1 | 2`, cleaning up large item showcases and API documentation.
- **Removed Button Split Feature**: Deleted the `split` prop, related conditional group CSS rules, and showcase sections from `ButtonGroup` and `Button` components.

### Bug Fixes & Bundling Optimization
- **Vite Production Bundler & Duplicate React Fix**: Configured module resolution aliases (`react`, `react-dom`, `lucide-react`) and path normalization inside Vite's config. This deduplicates React/Lucide React instances during production builds in monorepo workspaces, completely resolving the blank page (`TypeError: Cannot read properties of null (reading 'useState')`) rendering issue on `npm run preview`.
- **Mobile Header Visibility Fix**: Prevented the header from hiding on scroll down on mobile viewports (`window.innerWidth <= 768`), ensuring consistent navigation visibility.
- **Mobile Spacing & Padding Adjustments**: 
  - Aligned `.home-page` mobile margins with the rest of the documentation layout by setting padding to `0 20px`.
  - Added `flexWrap: 'wrap'` to flex containers in component showcases to prevent horizontal scrolling/clipping on small viewports.

## [2.0.3] - 2026-06-30
### Features & Refinements
- **Redesigned Alert and Accordion Components**: Overhauled the visual design and layouts of `Alert` and `Accordion` components for improved aesthetics and usability.

## [2.0.2] - 2026-06-25
### Features & Refinements
- **Select Menu Overflow Handling**: Implemented horizontal fading masks (`mask-image`) for long text option labels, input text, and trigger values.
- **Select Layout Enhancements**: Refined layout spacing with standardized gaps and adjusted font size for large select triggers.

## [2.0.1] - 2026-06-24
### Features
- **Added Custom Accent Colors**: Added custom accent colors for `Input`, `Select`, and `Textarea` components.
- **Select Autocomplete**: Added autocomplete support to `Select`.
- **Sizing Support**: Added sizes to select items and `Action` components.

### Bug Fixes & Adjustments
- **Mobile Backgrounds**: Optimized background animations/shaders for mobile viewports.

## [2.0.0] - 2026-06-20
### Features
- **Added new Component (`ColorPicker`)**: Introduced a highly-interactive, premium color picker component with support for custom formats, visual spectrum selection, presets, and alpha channel configuration.
- **Introducing Background Shaders**:
  - Added the `LiquidChrome` background component (a highly-dynamic fluid chrome liquid canvas animation).
  - Added the `LumenBeam` background component (a premium interactive beam light shader effect).
  - Added the `SatinFlow` background component (a smooth, modern flowing color pattern animation).
- **Library Rebranding**: Rebranded the package from `@unburn/ui` to `@unbrn/ui` across all codebases, packages, imports, and references.
- **Redesigned Documentation Site**:
  - Overhauled the documentation homepage with a left-aligned hero layout, modern typography, and a fading Liquid Chrome background.
  - Redesigned the sticky header to include inline navigation links, a mobile-responsive search trigger, and Discord link integrations.
  - Unified sizing structures (`sm`, `default`, `lg`) and heights (`32px`/`42px`/`52px`) across inputs, buttons, and select dropdowns.

### Bug Fixes & Adjustments
- **Properties and API Validation**: Verified and corrected property tables across all component pages (including `Checkbox`, `Dock`, `Input`, `Slider`, and `VoiceAgent`) to ensure 100% alignment with actual TypeScript interfaces.
- **Textarea Class Typo**: Standardized styling class names in `Textarea.css` to use hyphens (`unbrn-textarea-*`), matching the React component classes.
- **Mobile Responsiveness**: Addressed multiple styling regressions on smaller viewports, including header spacing, padding alignments, and hero button stacking on the homepage.