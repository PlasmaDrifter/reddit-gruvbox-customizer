# Reddit Gruvbox Customizer

Firefox / Zen Browser MV3 extension for live-theming `reddit.com` (both `www.reddit.com` / `sh.reddit` and `old.reddit.com`) with built-in Gruvbox presets, custom saved themes, a shade color picker, and optional rounded corners for posts, images, and videos.

## Folders
- `release/`: release source (`reddit-gruvbox-customizer-test-20261221@plasmadrifter`, v`0.2.3`)
- `test/`: test build source (`reddit-gruvbox-customizer-test-20261221@plasmadrifter`, v`0.2.3`)

## Features
- Built-in Gruvbox Dark presets (`Luciole`, `Hard`, `Soft`, `Aqua`, `Cream`)
- Save, apply, and delete up to 30 custom themes
- Bidirectional shade color picker popover with quick color chips, shade slider, hex input, live preview, and cancel/revert
- Rounded corners toggle and `0px`-`24px` roundness slider for posts, images, galleries, thumbnails, and videos on both `sh.reddit` and `old.reddit.com`
- Consistent `16px` horizontal padding inside opened post (`CommentsPage`) cards
- JSON export, import, and reset

## Load in Firefox / Zen Browser
1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select `release/manifest.json` (or `test/manifest.json`).

## Lint & Package
```bash
cd release
web-ext lint
web-ext build --overwrite-dest --filename "reddit_gruvbox_customizer-0.2.3.zip"
```
