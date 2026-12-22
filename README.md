# Reddit Gruvbox Customizer

Firefox and Zen Browser Manifest V3 extension for live-theming both New Reddit (`www.reddit.com` / `sh.reddit`) and Old Reddit (`old.reddit.com`) with Gruvbox Dark palettes, flexible layout controls, readability tweaks, and optional CSS-only declutter toggles.

Every setting updates open Reddit tabs live and is stored locally on your device.

## Screenshots

### Feed (Luciole Preset, Rounded Corners & Borders)
![Reddit feed styled with Luciole Gruvbox Dark preset, rounded corners, post gap, and borders](screenshots/01-feed-luciole-rounded.png)

### Opened Post (Color-Coded Gruvbox Comment Thread Lines)
![Opened Reddit post with consistent inner padding and color-coded Gruvbox comment thread lines](screenshots/02-post-thread-lines.png)

### Popup Tabs
| Colors | Layout |
| --- | --- |
| ![Colors tab](screenshots/03-popup-colors.png) | ![Layout tab](screenshots/04-popup-layout.png) |

| Reading | Declutter |
| --- | --- |
| ![Reading tab](screenshots/05-popup-reading.png) | ![Declutter tab](screenshots/06-popup-declutter.png) |

## Features

### Colors
- 5 built-in Gruvbox Dark presets: **Luciole**, **Hard**, **Soft**, **Aqua**, and **Cream**.
- Save, apply, and delete up to 30 custom themes.
- Customize 15 color tokens across **Surfaces**, **Text** (including a dedicated **Visited Post Title** color), and **Accents & Links**.
- Built-in bidirectional shade color picker with quick color chips, darker-to-lighter shade slider, hex input, live preview, and cancel/revert.

### Layout & Spacing
- Optional rounded corners for post cards, images, galleries, thumbnails, and videos (`0px`–`24px`), with a toggle to set **Media** roundness separately from **Posts**.
- **Post gap** slider (`0px`–`24px`) for vertical spacing between feed cards (feed divider `<hr>` lines are automatically hidden when spacing or rounding is active).
- **Inner padding** slider (`8px`–`32px`) kept consistent across both the main feed and opened post (`CommentsPage`) cards, with the floating back button offset dynamically outside the card edge.
- Optional **Card border** toggle and thickness slider (`1px`–`3px`) synced with media container outlines.
- Optional **Feed width** slider (`640px`–`1400px`) to narrow or widen the main column on large monitors.

### Reading & Comments
- Optional color-coded **Gruvbox thread lines** cycling orange, yellow, aqua, green, blue, and purple across nested comment depths.
- Toggle to disable the `shreddit-post:hover` background shift.
- Optional custom **Typography** with font size and line-height sliders for **Post Titles** (`14px`–`32px`), **Post Body** (`12px`–`24px`), and **Comments** (`12px`–`22px`).

### Declutter & Site Controls
- Separate enable/disable toggles for **New Reddit (`sh.reddit`)** and **Old Reddit (`old.reddit.com`)**.
- Optional CSS-only toggles to hide the **Left sidebar**, **Right sidebar**, **Join buttons on posts**, **Promoted / ad posts**, and **Promo & recommendation cards**.

### Backup & Popup UX
- Four-tab popup (**Colors**, **Layout**, **Reading**, **Declutter**) with keyboard navigation (`ArrowLeft` / `ArrowRight` / `Home` / `End`).
- Export and import your complete configuration (colors, saved themes, layout, reading, and declutter settings) as JSON.
- Per-tab reset buttons (**Reset Layout**, **Reset Reading**, **Show All Elements**) plus **Reset All**.

## Project Layout

- `release/` — release source (`reddit-gruvbox-customizer@plasmadrifter`, `v0.6.0`)
- `test/` — development/test build source (`reddit-gruvbox-customizer-test-20261221@plasmadrifter`, `v0.2.5`)

## Installation

### Recommended: Mozilla Add-ons (AMO)
Install directly from [Reddit Gruvbox Customizer on Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/reddit-gruvbox-customizer/) for automatic updates and signed installation in Firefox and Zen Browser.

### Alternative: From GitHub Releases (`.xpi` / `.zip`)
1. Download `reddit_gruvbox_customizer-0.6.0.xpi` from the latest GitHub Release.
2. For temporary loading during development:
   - Open `about:debugging#/runtime/this-firefox`.
   - Click **Load Temporary Add-on...**.
   - Select `release/manifest.json` (or the downloaded `.xpi`/`.zip`).

## Development, Lint & Package

Requires [`web-ext`](https://extensionworkshop.com/documentation/develop/getting-started-with-web-ext/).

```bash
cd release
web-ext lint
web-ext build --overwrite-dest --filename "reddit_gruvbox_customizer-0.6.0.zip"
cp web-ext-artifacts/reddit_gruvbox_customizer-0.6.0.zip web-ext-artifacts/reddit_gruvbox_customizer-0.6.0.xpi
```

## Privacy & Permissions

- Requests only the `storage` permission to save preferences locally via `browser.storage.local`.
- Makes no external network requests and collects no user data (`data_collection_permissions.required: ["none"]`).

## Disclaimer

This is an unofficial third-party extension and is not affiliated with or endorsed by Reddit, Inc.
