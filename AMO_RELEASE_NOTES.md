# Reddit Gruvbox Customizer — Release Notes

## v0.6.3

- Matched comment composer / reply / edit input font size and line height to the **Comments** typography sliders when **Typography** is enabled (covers `sh.reddit` rich-text Lexical, markdown, and collapsed `Join the conversation` trigger inputs across both light DOM and nested Shadow DOM, plus `old.reddit.com` comment textareas).

## v0.6.2

- Fixed clipped/dim rounded border corners on images, GIFs, videos, and post cards (`sh.reddit`) by clearing Reddit's inner `.pointer-events-none.inset-0` overlay border (which was being clipped by its `overflow: hidden` parent's rounded mask) and rendering both post and media outlines as unclipped `box-shadow` rings on the outer elements.
- Applied the same unclipped `1px` subtle media outline when **Rounded Corners** is enabled without **Card border**.
- Expanded the **Border width** slider range from `1px`–`3px` to `1px`–`6px` (still default `1px`) with zero layout shift when adjusting thickness.

## v0.6.1

- Added **Autoplay GIFs** toggle under **Reading -> Comments & Interaction** (off by default). Automatically plays muted, looping GIFs when scrolled into view (including lazy-hydrated `sh.reddit` `<shreddit-player>` elements), pauses them when scrolled out of view, and respects manual click-to-pause.
- Added **Left Sidebar** typography sliders (**Size** `10px`–`24px` and **Line height** `1.00`–`2.20`) under **Reading -> Typography**, including Shadow DOM piercing so both light-DOM headings and shadow-DOM nav links and community items resize consistently without scaling icons or avatars.
- Added **Advertise on Reddit button** toggle under **Declutter -> Hide Elements** (enabled by default) to hide the header Advertise icon button.
- Fixed a stray horizontal divider line above the first feed post card (`hr:has(+ shreddit-feed)`).

## v0.6.0

- Initial AMO release of Reddit Gruvbox Customizer (`reddit-gruvbox-customizer@plasmadrifter`).
- Four-tab popup interface (`Colors`, `Layout`, `Reading`, `Declutter`) with keyboard navigation and per-tab reset buttons.
- 5 Gruvbox Dark presets (`Luciole`, `Hard`, `Soft`, `Aqua`, `Cream`), up to 30 saved custom themes, dedicated **Visited Post Title** color, and bidirectional shade color picker.
- Layout & spacing controls: rounded corners (with separate media roundness toggle), post gap, inner padding (matched across feed and opened posts), card border thickness, and feed width slider.
- Reading controls: color-coded Gruvbox comment thread lines, post hover highlight toggle, and typography sliders for post titles, bodies, and comments.
- Declutter & site controls: separate New Reddit (`sh.reddit`) and Old Reddit (`old.reddit.com`) toggles plus CSS-only hiding for sidebars, Join buttons, promoted/ad posts, and promo/recommendation cards.
