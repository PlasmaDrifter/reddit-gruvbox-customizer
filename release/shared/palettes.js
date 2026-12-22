(function (globalScope) {
  "use strict";

  const COLOR_GROUPS = [
    {
      id: "surfaces",
      label: "Surfaces",
      fields: [
        { key: "bgBase", label: "Page Background" },
        { key: "bgSurface", label: "Cards & Panels" },
        { key: "bgElevated", label: "Inputs & Code" },
        { key: "bgHover", label: "Hover & Buttons" },
        { key: "bgStrong", label: "Selected / Active" },
        { key: "border", label: "Borders & Lines" }
      ]
    },
    {
      id: "text",
      label: "Text",
      fields: [
        { key: "textBright", label: "Headings & Titles" },
        { key: "textMain", label: "Body Text" },
        { key: "textMuted", label: "Muted Metadata" }
      ]
    },
    {
      id: "accents",
      label: "Accents & Links",
      fields: [
        { key: "accent", label: "Primary Accent" },
        { key: "accentHover", label: "Accent Hover" },
        { key: "link", label: "Links & Downvote" },
        { key: "warn", label: "Hover Link / Warn" },
        { key: "error", label: "Error / Danger" }
      ]
    }
  ];

  const PRESETS = {
    luciole: {
      label: "Luciole",
      colors: {
        bgBase: "#282828",
        bgSurface: "#32302f",
        bgElevated: "#1d2021",
        bgHover: "#3c3836",
        bgStrong: "#504945",
        border: "#504945",
        textBright: "#fbf1c7",
        textMain: "#ebdbb2",
        textMuted: "#d5c4a1",
        accent: "#d65d0e",
        accentHover: "#fe8019",
        link: "#83a598",
        warn: "#fabd2f",
        error: "#fb4934"
      }
    },
    hard: {
      label: "Hard",
      colors: {
        bgBase: "#1d2021",
        bgSurface: "#282828",
        bgElevated: "#141617",
        bgHover: "#32302f",
        bgStrong: "#504945",
        border: "#3c3836",
        textBright: "#fbf1c7",
        textMain: "#ebdbb2",
        textMuted: "#bdae93",
        accent: "#d65d0e",
        accentHover: "#fe8019",
        link: "#83a598",
        warn: "#fabd2f",
        error: "#fb4934"
      }
    },
    soft: {
      label: "Soft",
      colors: {
        bgBase: "#32302f",
        bgSurface: "#3c3836",
        bgElevated: "#282828",
        bgHover: "#504945",
        bgStrong: "#665c54",
        border: "#665c54",
        textBright: "#fbf1c7",
        textMain: "#ebdbb2",
        textMuted: "#d5c4a1",
        accent: "#fe8019",
        accentHover: "#fabd2f",
        link: "#8ec07c",
        warn: "#fabd2f",
        error: "#fb4934"
      }
    },
    aqua: {
      label: "Aqua",
      colors: {
        bgBase: "#282828",
        bgSurface: "#32302f",
        bgElevated: "#1d2021",
        bgHover: "#394842",
        bgStrong: "#504945",
        border: "#45544e",
        textBright: "#fbf1c7",
        textMain: "#ebdbb2",
        textMuted: "#d5c4a1",
        accent: "#83a598",
        accentHover: "#8ec07c",
        link: "#fabd2f",
        warn: "#fe8019",
        error: "#fb4934"
      }
    },
    cream: {
      label: "Cream",
      colors: {
        bgBase: "#282828",
        bgSurface: "#32302f",
        bgElevated: "#1d2021",
        bgHover: "#3c3836",
        bgStrong: "#504945",
        border: "#665c54",
        textBright: "#fbf1c7",
        textMain: "#ebdbb2",
        textMuted: "#d5c4a1",
        accent: "#ebdbb2",
        accentHover: "#fbf1c7",
        link: "#83a598",
        warn: "#fabd2f",
        error: "#fb4934"
      }
    }
  };

  const DEFAULT_ROUNDED_CORNERS = {
    enabled: false,
    radius: 12
  };

  const ROUNDED_MIN = 0;
  const ROUNDED_MAX = 24;

  const DEFAULT_SETTINGS = {
    enabled: true,
    preset: "luciole",
    colors: { ...PRESETS.luciole.colors },
    roundedCorners: { ...DEFAULT_ROUNDED_CORNERS },
    customThemes: {}
  };

  const MAX_CUSTOM_THEMES = 30;
  const MAX_THEME_NAME_LEN = 32;
  const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

  function isValidHex(value) {
    return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value.trim());
  }

  function normalizeHex(value) {
    if (typeof value !== "string") {
      return null;
    }
    const clean = value.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
      return (
        "#" +
        clean[0] + clean[0] +
        clean[1] + clean[1] +
        clean[2] + clean[2]
      ).toLowerCase();
    }
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return "#" + clean.toLowerCase();
    }
    return null;
  }

  function sanitizeColor(value, fallback) {
    return normalizeHex(value) || fallback;
  }

  function sanitizeThemeName(value) {
    if (typeof value !== "string") {
      return "";
    }
    const trimmed = value.trim().slice(0, MAX_THEME_NAME_LEN);
    if (!trimmed || FORBIDDEN_KEYS.has(trimmed)) {
      return "";
    }
    return trimmed;
  }

  function normalizeColors(rawColors, baseColors) {
    const base = baseColors || PRESETS.luciole.colors;
    const source = rawColors && typeof rawColors === "object" ? rawColors : {};
    const colors = {};
    for (const key of Object.keys(base)) {
      colors[key] = sanitizeColor(source[key], base[key]);
    }
    return colors;
  }

  function normalizeCustomThemes(rawThemes) {
    const result = {};
    if (!rawThemes || typeof rawThemes !== "object" || Array.isArray(rawThemes)) {
      return result;
    }
    const entries = Object.entries(rawThemes);
    let count = 0;
    for (const [rawName, rawValue] of entries) {
      if (count >= MAX_CUSTOM_THEMES) {
        break;
      }
      const name = sanitizeThemeName(rawName);
      if (!name || !rawValue || typeof rawValue !== "object") {
        continue;
      }
      const rawColors = rawValue.colors && typeof rawValue.colors === "object" ? rawValue.colors : rawValue;
      result[name] = normalizeColors(rawColors, PRESETS.luciole.colors);
      count += 1;
    }
    return result;
  }

  function normalizeRoundedCorners(rawRounded) {
    const source = rawRounded && typeof rawRounded === "object" ? rawRounded : {};
    const rawRadius = Number(source.radius);
    const radius = Number.isFinite(rawRadius)
      ? Math.max(ROUNDED_MIN, Math.min(ROUNDED_MAX, Math.round(rawRadius)))
      : DEFAULT_ROUNDED_CORNERS.radius;
    return {
      enabled: typeof source.enabled === "boolean" ? source.enabled : DEFAULT_ROUNDED_CORNERS.enabled,
      radius
    };
  }

  function normalizeSettings(raw) {
    const base = PRESETS.luciole.colors;
    const source = raw && typeof raw === "object" ? raw : {};
    const customThemes = normalizeCustomThemes(source.customThemes);
    const colors = normalizeColors(source.colors, base);
    const roundedCorners = normalizeRoundedCorners(source.roundedCorners);

    let presetKey = "luciole";
    if (typeof source.preset === "string") {
      if (Object.prototype.hasOwnProperty.call(PRESETS, source.preset)) {
        presetKey = source.preset;
      } else if (source.preset === "custom") {
        presetKey = "custom";
      } else if (source.preset.startsWith("custom:")) {
        const customName = sanitizeThemeName(source.preset.slice("custom:".length));
        if (customName && Object.prototype.hasOwnProperty.call(customThemes, customName)) {
          presetKey = "custom:" + customName;
        } else {
          presetKey = "custom";
        }
      }
    }

    return {
      enabled: typeof source.enabled === "boolean" ? source.enabled : true,
      preset: presetKey,
      colors,
      roundedCorners,
      customThemes
    };
  }

  function buildRoundedCornersCss(roundedCorners, isOldReddit) {
    const rc = normalizeRoundedCorners(roundedCorners);
    if (!rc.enabled || rc.radius <= 0) {
      return "";
    }
    const r = rc.radius;
    const thumbR = Math.min(r, 12);

    if (isOldReddit) {
      return `
#header-bottom-right, .thing, .commentarea .comment, .link, .infobar, .roundfield {
  border-radius: ${r}px !important;
}
.thing .expando img,
.thing .expando video,
.thing .media-preview-content,
.thing .media-preview-content img,
.thing .media-preview-content video,
.thing .media-gallery,
.thing .thumbnail,
.thing .thumbnail img {
  border-radius: ${r}px !important;
  overflow: hidden !important;
}
`;
    }

    return `
shreddit-post,
article > shreddit-post,
shreddit-feed shreddit-post,
#right-sidebar-container aside {
  border-radius: ${r}px !important;
}

shreddit-feed > hr,
shreddit-feed faceplate-batch > hr,
article + hr {
  display: none !important;
}

shreddit-feed article,
article.w-full:has(> shreddit-post) {
  margin-bottom: 4px !important;
  border-radius: ${r}px !important;
}

shreddit-post [slot="post-media-container"] > div,
shreddit-post [slot="post-media-container"] .rounded-4,
shreddit-post [slot="post-media-container"] .pointer-events-none.inset-0,
shreddit-post shreddit-media-lightbox-listener,
shreddit-post shreddit-aspect-ratio,
shreddit-post gallery-carousel,
shreddit-post shreddit-player,
shreddit-post shreddit-player-2,
shreddit-post shreddit-embed,
shreddit-post .media-lightbox-img,
shreddit-post [data-testid="post-content-image"],
shreddit-post [slot="post-media-container"] img,
shreddit-post [slot="post-media-container"] video,
shreddit-post [slot="post-media-container"] iframe,
shreddit-media-lightbox-listener img,
shreddit-media-lightbox-listener video,
shreddit-player video,
shreddit-player-2 video,
img.preview-img,
video.media-element {
  border-radius: ${r}px !important;
}

shreddit-post [slot="post-media-container"] > div.overflow-hidden,
shreddit-post shreddit-aspect-ratio,
shreddit-post gallery-carousel,
shreddit-post shreddit-player,
shreddit-post shreddit-player-2,
shreddit-post shreddit-embed {
  overflow: hidden !important;
}

shreddit-post [slot="thumbnail"],
shreddit-post [slot="thumbnail"] img,
shreddit-post [slot="thumbnail"] a {
  border-radius: ${thumbR}px !important;
  overflow: hidden !important;
}
`;
  }

  function buildRedditCss(settings, isOldReddit) {
    const c = settings.colors;
    const roundedCss = buildRoundedCornersCss(settings.roundedCorners, isOldReddit);
    if (isOldReddit) {
      return `
html, body, .content, #header, #header-bottom-left, #sr-header-area, .side, .sidebox, .spacer {
  background-color: ${c.bgBase} !important;
  color: ${c.textMain} !important;
  border-color: ${c.border} !important;
}
#header-bottom-right, .thing, .commentarea .comment, .link, .md-container, .infobar, .roundfield {
  background-color: ${c.bgSurface} !important;
  color: ${c.textMain} !important;
  border-color: ${c.border} !important;
}
.thing .title, a.title { color: ${c.textBright} !important; }
.thing .title:visited, a.title:visited { color: ${c.textMuted} !important; }
a, .md a { color: ${c.link} !important; }
a:hover, .md a:hover { color: ${c.warn} !important; }
.tagline, .tagline a, .entry .buttons li a, .domain a { color: ${c.textMuted} !important; }
.arrow.upmod + .score, .score.likes { color: ${c.accentHover} !important; }
.arrow.downmod + .score, .score.dislikes { color: ${c.link} !important; }
.morelink, .morelink a, button, .btn {
  background: ${c.bgHover} !important;
  color: ${c.textMain} !important;
  border-color: ${c.border} !important;
}
.morelink:hover, button:hover, .btn:hover {
  background: ${c.accent} !important;
  color: ${c.bgElevated} !important;
}
input[type="text"], input[type="search"], textarea, code, pre {
  background-color: ${c.bgElevated} !important;
  color: ${c.textMain} !important;
  border: 1px solid ${c.border} !important;
}
.tabmenu li.selected a {
  background-color: ${c.bgSurface} !important;
  color: ${c.accentHover} !important;
  border-color: ${c.border} !important;
}
.tabmenu li a {
  background-color: ${c.bgElevated} !important;
  color: ${c.textMuted} !important;
}
::selection { background-color: ${c.accent} !important; color: ${c.bgElevated} !important; }
* { scrollbar-color: ${c.bgStrong} ${c.bgBase}; }
${roundedCss}`;
    }

    return `
:root, html, html.theme-dark, html.theme-beta, html.theme-rpl,
.theme-beta, .theme-dark, .theme-rpl, [data-theme="dark"],
body, shreddit-app, reddit-header-large, reddit-header-small,
shreddit-header, reddit-sidebar-nav, #right-sidebar-contents,
shreddit-post, shreddit-comment, shreddit-comments-sort-dropdown,
faceplate-dialog, faceplate-menu, faceplate-dropdown-menu {
  color-scheme: dark !important;
  --color-neutral-background: ${c.bgBase} !important;
  --color-neutral-background-strong: ${c.bgSurface} !important;
  --color-neutral-background-medium: ${c.bgSurface} !important;
  --color-neutral-background-weak: ${c.bgElevated} !important;
  --color-neutral-background-container: ${c.bgSurface} !important;
  --color-neutral-background-container-strong: ${c.bgSurface} !important;
  --color-neutral-background-container-weak: ${c.bgBase} !important;
  --color-neutral-background-hover: ${c.bgHover} !important;
  --color-neutral-background-selected: ${c.bgStrong} !important;
  --color-neutral-background-gilded: ${c.bgHover} !important;
  --color-neutral-background-highlighted: ${c.bgHover} !important;
  --shreddit-content-background: ${c.bgBase} !important;
  --color-canvas: ${c.bgBase} !important;
  --color-ui-canvas: ${c.bgBase} !important;
  --color-body: ${c.bgSurface} !important;
  --color-field: ${c.bgElevated} !important;
  --color-ui-modalbackground: ${c.bgSurface} !important;

  --color-tone-1: ${c.textBright} !important;
  --color-tone-2: ${c.textMain} !important;
  --color-tone-3: ${c.textMuted} !important;
  --color-tone-4: ${c.border} !important;
  --color-tone-5: ${c.bgHover} !important;
  --color-tone-6: ${c.bgSurface} !important;
  --color-tone-7: ${c.bgBase} !important;

  --color-neutral-border: ${c.border} !important;
  --color-neutral-border-weak: ${c.bgHover} !important;
  --color-neutral-border-medium: ${c.border} !important;
  --color-neutral-border-strong: ${c.textMuted} !important;

  --color-neutral-content: ${c.textMain} !important;
  --color-neutral-content-strong: ${c.textBright} !important;
  --color-neutral-content-weak: ${c.textMuted} !important;
  --color-neutral-content-disabled: ${c.bgStrong} !important;

  --color-secondary: ${c.textMain} !important;
  --color-secondary-plain: ${c.textMain} !important;
  --color-secondary-plain-hover: ${c.textBright} !important;
  --color-secondary-plain-weak: ${c.textMuted} !important;
  --color-secondary-background: ${c.bgHover} !important;
  --color-secondary-background-hover: ${c.bgStrong} !important;
  --color-secondary-background-selected: ${c.bgStrong} !important;
  --color-secondary-onBackground: ${c.textMain} !important;

  --color-brand-background: ${c.accent} !important;
  --color-brand-background-hover: ${c.accentHover} !important;
  --color-brand-onBackground: ${c.bgElevated} !important;
  --color-primary-background: ${c.accent} !important;
  --color-primary-background-hover: ${c.accentHover} !important;
  --color-primary-onBackground: ${c.bgElevated} !important;

  --color-a-default: ${c.link} !important;
  --color-a-hover: ${c.warn} !important;
  --color-a-visited: ${c.textMuted} !important;

  --color-action-upvote: ${c.accentHover} !important;
  --color-action-downvote: ${c.link} !important;
  --color-upvote-background: ${c.accentHover} !important;
  --color-downvote-background: ${c.link} !important;
  --color-upvote-content: ${c.accentHover} !important;
  --color-downvote-content: ${c.link} !important;
  --color-danger-content: ${c.error} !important;
  --color-warning-content: ${c.warn} !important;
  --color-success-content: ${c.link} !important;
  --color-global-focus: ${c.accentHover} !important;
  --color-global-brand-orangered: ${c.accent} !important;
}

html, body, shreddit-app, main, #main-content, .grid-container {
  background-color: ${c.bgBase} !important;
  color: ${c.textMain} !important;
}

header, reddit-header-large, reddit-header-small, shreddit-header, header > nav,
#left-sidebar-container, #left-sidebar, reddit-sidebar-nav,
#right-sidebar-container, #right-sidebar-contents, aside {
  background-color: ${c.bgBase} !important;
  color: ${c.textMain} !important;
  border-color: ${c.border} !important;
}

article shreddit-post, shreddit-post, #right-sidebar-container aside,
.bg-neutral-background-strong, .bg-neutral-background-medium,
.bg-neutral-background-container, [class*="bg-neutral-background-container"] {
  background-color: ${c.bgSurface} !important;
  color: ${c.textMain} !important;
  border-color: ${c.border} !important;
}

shreddit-post:hover {
  background-color: ${c.bgHover} !important;
}

shreddit-post[view-context="CommentsPage"],
main > shreddit-post {
  margin-left: 0 !important;
  margin-right: 0 !important;
  padding: 8px 16px 8px 16px !important;
}

shreddit-post[view-context="CommentsPage"] [slot="credit-bar"] pdp-back-button[class*="pdp-float-back-btn:absolute"],
main > shreddit-post [slot="credit-bar"] pdp-back-button[class*="pdp-float-back-btn:absolute"] {
  inset-inline-start: -3.5rem !important;
}

h1, h2, h3, h4, [slot="title"], [id^="post-title-"] {
  color: ${c.textBright} !important;
}

p, li, [slot="comment"], [slot="text-body"], .md, .text-neutral-content {
  color: ${c.textMain} !important;
}

.text-neutral-content-weak, time, faceplate-timeago, shreddit-post [slot="credit-bar"] {
  color: ${c.textMuted} !important;
}

a, .md a, [slot="text-body"] a, [slot="comment"] a {
  color: ${c.link} !important;
}

a:hover, .md a:hover {
  color: ${c.warn} !important;
}

hr, [data-testid="main-thread-line"], .border-neutral-border, .border-neutral-border-weak {
  border-color: ${c.border} !important;
}

input, textarea, select, pre, code {
  background-color: ${c.bgElevated} !important;
  color: ${c.textMain} !important;
  border-color: ${c.border} !important;
}

.button-primary, button.button-primary, a.button-primary {
  background-color: ${c.accent} !important;
  color: ${c.bgElevated} !important;
  border-color: ${c.accent} !important;
}

.button-primary:hover, button.button-primary:hover, a.button-primary:hover {
  background-color: ${c.accentHover} !important;
}

* { scrollbar-color: ${c.bgStrong} ${c.bgBase}; }
::selection { background-color: ${c.accent} !important; color: ${c.bgElevated} !important; }
${roundedCss}`;
  }

  globalScope.RedditGruvbox = {
    STORAGE_KEY: "redditGruvboxSettings",
    COLOR_GROUPS,
    PRESETS,
    DEFAULT_SETTINGS,
    DEFAULT_ROUNDED_CORNERS,
    ROUNDED_MIN,
    ROUNDED_MAX,
    MAX_CUSTOM_THEMES,
    MAX_THEME_NAME_LEN,
    isValidHex,
    normalizeHex,
    sanitizeThemeName,
    normalizeColors,
    normalizeCustomThemes,
    normalizeRoundedCorners,
    normalizeSettings,
    buildRedditCss
  };
})(globalThis);
