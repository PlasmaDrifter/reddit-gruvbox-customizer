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
        { key: "textMuted", label: "Muted Metadata" },
        { key: "textVisited", label: "Visited Post Title" }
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
        textVisited: "#a89984",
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
        textVisited: "#928374",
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
        textVisited: "#a89984",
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
        textVisited: "#928374",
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
        textVisited: "#a89984",
        accent: "#ebdbb2",
        accentHover: "#fbf1c7",
        link: "#83a598",
        warn: "#fabd2f",
        error: "#fb4934"
      }
    }
  };

  const THREAD_COLORS = [
    "#d65d0e", // orange
    "#d79921", // yellow
    "#689d6a", // aqua
    "#98971a", // green
    "#458588", // blue
    "#b16286"  // purple
  ];

  const DEFAULT_LAYOUT = {
    roundedEnabled: false,
    postRadius: 12,
    separateMediaRadius: false,
    mediaRadius: 12,
    postGap: 8,
    innerPadding: 16,
    cardBorderEnabled: false,
    cardBorderWidth: 1,
    feedWidthEnabled: false,
    feedWidth: 732
  };

  const DEFAULT_READING = {
    rainbowThreadLines: false,
    hoverHighlight: true,
    autoplayGifs: false,
    typographyEnabled: false,
    titleFontSize: 18,
    titleLineHeight: 1.35,
    bodyFontSize: 14,
    bodyLineHeight: 1.5,
    commentFontSize: 14,
    commentLineHeight: 1.45,
    sidebarFontSize: 14,
    sidebarLineHeight: 1.4
  };

  const DEFAULT_DECLUTTER = {
    enableNewReddit: true,
    enableOldReddit: true,
    hideLeftSidebar: false,
    hideRightSidebar: false,
    hideJoinButtons: false,
    hideAds: false,
    hidePromoCards: false,
    hideAdvertiseButton: true
  };

  const LAYOUT_BOUNDS = {
    postRadius: { min: 0, max: 24 },
    mediaRadius: { min: 0, max: 24 },
    postGap: { min: 0, max: 24 },
    innerPadding: { min: 8, max: 32 },
    cardBorderWidth: { min: 1, max: 6 },
    feedWidth: { min: 640, max: 1400 }
  };

  const READING_BOUNDS = {
    titleFontSize: { min: 14, max: 32 },
    titleLineHeight: { min: 1.0, max: 2.0 },
    bodyFontSize: { min: 12, max: 24 },
    bodyLineHeight: { min: 1.1, max: 2.2 },
    commentFontSize: { min: 12, max: 22 },
    commentLineHeight: { min: 1.1, max: 2.2 },
    sidebarFontSize: { min: 10, max: 24 },
    sidebarLineHeight: { min: 1.0, max: 2.2 }
  };

  const DEFAULT_SETTINGS = {
    enabled: true,
    preset: "luciole",
    colors: { ...PRESETS.luciole.colors },
    layout: { ...DEFAULT_LAYOUT },
    reading: { ...DEFAULT_READING },
    declutter: { ...DEFAULT_DECLUTTER },
    customThemes: {}
  };

  const MAX_CUSTOM_THEMES = 30;
  const MAX_THEME_NAME_LEN = 32;
  const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

  function clampInt(value, bounds, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) {
      return fallback;
    }
    return Math.max(bounds.min, Math.min(bounds.max, Math.round(num)));
  }

  function clampFloat(value, bounds, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) {
      return fallback;
    }
    const clamped = Math.max(bounds.min, Math.min(bounds.max, num));
    return Math.round(clamped * 20) / 20;
  }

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

  function normalizeLayout(rawLayout, legacyRounded) {
    const source = rawLayout && typeof rawLayout === "object" ? rawLayout : {};
    const legacy = legacyRounded && typeof legacyRounded === "object" ? legacyRounded : {};

    const roundedEnabled = typeof source.roundedEnabled === "boolean"
      ? source.roundedEnabled
      : (typeof legacy.enabled === "boolean" ? legacy.enabled : DEFAULT_LAYOUT.roundedEnabled);

    const postRadius = clampInt(
      source.postRadius !== undefined ? source.postRadius : legacy.radius,
      LAYOUT_BOUNDS.postRadius,
      DEFAULT_LAYOUT.postRadius
    );

    const separateMediaRadius = typeof source.separateMediaRadius === "boolean"
      ? source.separateMediaRadius
      : DEFAULT_LAYOUT.separateMediaRadius;

    const mediaRadius = clampInt(
      source.mediaRadius,
      LAYOUT_BOUNDS.mediaRadius,
      postRadius
    );

    return {
      roundedEnabled,
      postRadius,
      separateMediaRadius,
      mediaRadius,
      postGap: clampInt(source.postGap, LAYOUT_BOUNDS.postGap, DEFAULT_LAYOUT.postGap),
      innerPadding: clampInt(source.innerPadding, LAYOUT_BOUNDS.innerPadding, DEFAULT_LAYOUT.innerPadding),
      cardBorderEnabled: typeof source.cardBorderEnabled === "boolean"
        ? source.cardBorderEnabled
        : DEFAULT_LAYOUT.cardBorderEnabled,
      cardBorderWidth: clampInt(
        source.cardBorderWidth,
        LAYOUT_BOUNDS.cardBorderWidth,
        DEFAULT_LAYOUT.cardBorderWidth
      ),
      feedWidthEnabled: typeof source.feedWidthEnabled === "boolean"
        ? source.feedWidthEnabled
        : DEFAULT_LAYOUT.feedWidthEnabled,
      feedWidth: clampInt(source.feedWidth, LAYOUT_BOUNDS.feedWidth, DEFAULT_LAYOUT.feedWidth)
    };
  }

  function normalizeReading(rawReading) {
    const source = rawReading && typeof rawReading === "object" ? rawReading : {};
    return {
      rainbowThreadLines: typeof source.rainbowThreadLines === "boolean"
        ? source.rainbowThreadLines
        : DEFAULT_READING.rainbowThreadLines,
      hoverHighlight: typeof source.hoverHighlight === "boolean"
        ? source.hoverHighlight
        : DEFAULT_READING.hoverHighlight,
      autoplayGifs: typeof source.autoplayGifs === "boolean"
        ? source.autoplayGifs
        : DEFAULT_READING.autoplayGifs,
      typographyEnabled: typeof source.typographyEnabled === "boolean"
        ? source.typographyEnabled
        : DEFAULT_READING.typographyEnabled,
      titleFontSize: clampInt(source.titleFontSize, READING_BOUNDS.titleFontSize, DEFAULT_READING.titleFontSize),
      titleLineHeight: clampFloat(source.titleLineHeight, READING_BOUNDS.titleLineHeight, DEFAULT_READING.titleLineHeight),
      bodyFontSize: clampInt(source.bodyFontSize, READING_BOUNDS.bodyFontSize, DEFAULT_READING.bodyFontSize),
      bodyLineHeight: clampFloat(source.bodyLineHeight, READING_BOUNDS.bodyLineHeight, DEFAULT_READING.bodyLineHeight),
      commentFontSize: clampInt(source.commentFontSize, READING_BOUNDS.commentFontSize, DEFAULT_READING.commentFontSize),
      commentLineHeight: clampFloat(source.commentLineHeight, READING_BOUNDS.commentLineHeight, DEFAULT_READING.commentLineHeight),
      sidebarFontSize: clampInt(source.sidebarFontSize, READING_BOUNDS.sidebarFontSize, DEFAULT_READING.sidebarFontSize),
      sidebarLineHeight: clampFloat(source.sidebarLineHeight, READING_BOUNDS.sidebarLineHeight, DEFAULT_READING.sidebarLineHeight)
    };
  }

  function normalizeDeclutter(rawDeclutter) {
    const source = rawDeclutter && typeof rawDeclutter === "object" ? rawDeclutter : {};
    return {
      enableNewReddit: typeof source.enableNewReddit === "boolean"
        ? source.enableNewReddit
        : DEFAULT_DECLUTTER.enableNewReddit,
      enableOldReddit: typeof source.enableOldReddit === "boolean"
        ? source.enableOldReddit
        : DEFAULT_DECLUTTER.enableOldReddit,
      hideLeftSidebar: typeof source.hideLeftSidebar === "boolean"
        ? source.hideLeftSidebar
        : DEFAULT_DECLUTTER.hideLeftSidebar,
      hideRightSidebar: typeof source.hideRightSidebar === "boolean"
        ? source.hideRightSidebar
        : DEFAULT_DECLUTTER.hideRightSidebar,
      hideJoinButtons: typeof source.hideJoinButtons === "boolean"
        ? source.hideJoinButtons
        : DEFAULT_DECLUTTER.hideJoinButtons,
      hideAds: typeof source.hideAds === "boolean"
        ? source.hideAds
        : DEFAULT_DECLUTTER.hideAds,
      hidePromoCards: typeof source.hidePromoCards === "boolean"
        ? source.hidePromoCards
        : DEFAULT_DECLUTTER.hidePromoCards,
      hideAdvertiseButton: typeof source.hideAdvertiseButton === "boolean"
        ? source.hideAdvertiseButton
        : DEFAULT_DECLUTTER.hideAdvertiseButton
    };
  }

  function normalizeSettings(raw) {
    const base = PRESETS.luciole.colors;
    const source = raw && typeof raw === "object" ? raw : {};
    const customThemes = normalizeCustomThemes(source.customThemes);
    const colors = normalizeColors(source.colors, base);
    const layout = normalizeLayout(source.layout, source.roundedCorners);
    const reading = normalizeReading(source.reading);
    const declutter = normalizeDeclutter(source.declutter);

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
      layout,
      reading,
      declutter,
      customThemes
    };
  }

  function buildRainbowThreadCss(isOldReddit) {
    if (isOldReddit) {
      const rules = [];
      for (let i = 0; i < THREAD_COLORS.length; i += 1) {
        const selectorParts = [".commentarea"];
        for (let d = 0; d <= i; d += 1) {
          selectorParts.push(".comment");
        }
        rules.push(`${selectorParts.join(" > .sitetable > ")} .child { border-left-color: ${THREAD_COLORS[i]} !important; }`);
      }
      return rules.join("\n") + "\n";
    }

    const lines = [];
    for (let depth = 0; depth < 18; depth += 1) {
      const color = THREAD_COLORS[depth % THREAD_COLORS.length];
      lines.push(`shreddit-comment[depth="${depth}"] > details > .comment-main-grid { --thread-color: ${color} !important; }`);
    }
    lines.push(`@media (hover: hover) { shreddit-comment > details:has(> summary > .threadline-strip:hover) > .comment-main-grid { --thread-color: #fbf1c7 !important; } }`);
    return "\n" + lines.join("\n") + "\n";
  }

  function buildOldRedditExtraCss(settings) {
    const c = settings.colors;
    const l = settings.layout;
    const rd = settings.reading;
    const d = settings.declutter;
    const chunks = [];

    if (l.roundedEnabled) {
      const postR = l.postRadius;
      const mediaR = l.separateMediaRadius ? l.mediaRadius : postR;
      if (postR > 0) {
        chunks.push(`
#header-bottom-right, .thing, .commentarea .comment, .link, .infobar, .roundfield {
  border-radius: ${postR}px !important;
}`);
      }
      if (mediaR > 0) {
        chunks.push(`
.thing .expando img,
.thing .expando video,
.thing .media-preview-content,
.thing .media-preview-content img,
.thing .media-preview-content video,
.thing .media-gallery,
.thing .thumbnail,
.thing .thumbnail img {
  border-radius: ${mediaR}px !important;
  overflow: hidden !important;
}`);
      }
    }

    if (l.roundedEnabled || l.postGap !== DEFAULT_LAYOUT.postGap) {
      chunks.push(`
.linklisting > .thing.link {
  margin-bottom: ${l.postGap}px !important;
}`);
    }

    if (l.innerPadding !== DEFAULT_LAYOUT.innerPadding) {
      chunks.push(`
.linklisting > .thing.link {
  padding: 8px ${l.innerPadding}px !important;
}`);
    }

    if (l.cardBorderEnabled) {
      chunks.push(`
.thing.link, .commentarea .comment, .infobar, .roundfield {
  border: ${l.cardBorderWidth}px solid ${c.border} !important;
}`);
    }

    if (l.feedWidthEnabled) {
      chunks.push(`
.content {
  max-width: ${l.feedWidth}px !important;
  margin-left: auto !important;
  margin-right: auto !important;
}`);
    }

    if (!rd.hoverHighlight) {
      chunks.push(`
.thing.link:hover {
  background-color: ${c.bgSurface} !important;
}`);
    }

    if (rd.rainbowThreadLines) {
      chunks.push(buildRainbowThreadCss(true));
    }

    if (rd.typographyEnabled) {
      chunks.push(`
.thing .title, a.title {
  font-size: ${rd.titleFontSize}px !important;
  line-height: ${rd.titleLineHeight} !important;
}
.link .usertext-body .md p,
.link .usertext-body .md li {
  font-size: ${rd.bodyFontSize}px !important;
  line-height: ${rd.bodyLineHeight} !important;
}
.comment .usertext-body .md p,
.comment .usertext-body .md li,
.commentarea .usertext-edit textarea,
.comment .usertext-edit textarea {
  font-size: ${rd.commentFontSize}px !important;
  line-height: ${rd.commentLineHeight} !important;
}`);
    }

    if (d.hideRightSidebar) {
      chunks.push(`.side { display: none !important; } body > .content { margin-right: 12px !important; }`);
    }
    if (d.hideJoinButtons) {
      chunks.push(`.fancy-toggle-button { display: none !important; }`);
    }
    if (d.hideAds) {
      chunks.push(`.promotedlink, .organic-listing, #ad_main, .dfp-ad-container { display: none !important; }`);
    }

    return chunks.join("\n");
  }

  function buildNewRedditExtraCss(settings) {
    const c = settings.colors;
    const l = settings.layout;
    const rd = settings.reading;
    const d = settings.declutter;
    const chunks = [];

    const p = l.innerPadding;
    chunks.push(`
shreddit-post[view-context="CommentsPage"],
main > shreddit-post {
  margin-left: 0 !important;
  margin-right: 0 !important;
  padding: 8px ${p}px 8px ${p}px !important;
}

shreddit-post[view-context="CommentsPage"] [slot="credit-bar"] pdp-back-button[class*="pdp-float-back-btn:absolute"],
main > shreddit-post [slot="credit-bar"] pdp-back-button[class*="pdp-float-back-btn:absolute"] {
  inset-inline-start: calc(-1 * (${p}px + 2.5rem)) !important;
}`);

    if (p !== DEFAULT_LAYOUT.innerPadding) {
      chunks.push(`
shreddit-feed shreddit-post,
article > shreddit-post {
  padding-left: ${p}px !important;
  padding-right: ${p}px !important;
}`);
    }

    if (l.roundedEnabled) {
      const postR = l.postRadius;
      const mediaR = l.separateMediaRadius ? l.mediaRadius : postR;
      const thumbR = Math.min(mediaR, 12);

      chunks.push(`
shreddit-post,
article > shreddit-post,
shreddit-feed shreddit-post,
#right-sidebar-container aside {
  border-radius: ${postR}px !important;
}

shreddit-feed article,
article.w-full:has(> shreddit-post) {
  border-radius: ${postR}px !important;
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
  border-radius: ${mediaR}px !important;
}

shreddit-post [slot="post-media-container"] .pointer-events-none.inset-0 {
  border: 0 !important;
  box-shadow: none !important;
}

shreddit-post [slot="post-media-container"] > div.overflow-hidden,
shreddit-post [slot="post-media-container"] > div.rounded-4 {
  border: 0 !important;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.12) !important;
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
}`);
    }

    if (l.roundedEnabled || l.postGap !== DEFAULT_LAYOUT.postGap) {
      chunks.push(`
shreddit-feed > hr,
shreddit-feed faceplate-batch > hr,
article + hr,
hr:has(+ shreddit-feed) {
  display: none !important;
}

shreddit-feed article,
article.w-full:has(> shreddit-post) {
  margin-bottom: ${l.postGap}px !important;
}

shreddit-feed article > shreddit-post,
shreddit-feed shreddit-post {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}`);
    }

    if (l.cardBorderEnabled) {
      const w = l.cardBorderWidth;
      chunks.push(`
shreddit-post,
article > shreddit-post,
shreddit-feed shreddit-post,
#right-sidebar-container aside {
  border: 0 !important;
  box-shadow: 0 0 0 ${w}px ${c.border} !important;
}

shreddit-post [slot="post-media-container"] .pointer-events-none.inset-0 {
  border: 0 !important;
  box-shadow: none !important;
}

shreddit-post [slot="post-media-container"] > div.overflow-hidden,
shreddit-post [slot="post-media-container"] > div.rounded-4 {
  border: 0 !important;
  box-shadow: 0 0 0 ${w}px ${c.border} !important;
}`);
    }

    if (rd.hoverHighlight) {
      chunks.push(`
shreddit-post:hover {
  background-color: ${c.bgHover} !important;
}`);
    } else {
      chunks.push(`
shreddit-post:hover,
shreddit-post:focus-within {
  background-color: ${c.bgSurface} !important;
}`);
    }

    if (rd.rainbowThreadLines) {
      chunks.push(buildRainbowThreadCss(false));
    }

    if (rd.typographyEnabled) {
      chunks.push(`
shreddit-post [slot="title"],
shreddit-post [id^="post-title-"] {
  font-size: ${rd.titleFontSize}px !important;
  line-height: ${rd.titleLineHeight} !important;
}

shreddit-post [slot="text-body"],
shreddit-post [slot="text-body"] p,
shreddit-post [slot="text-body"] li {
  font-size: ${rd.bodyFontSize}px !important;
  line-height: ${rd.bodyLineHeight} !important;
}

shreddit-comment [slot="comment"],
shreddit-comment [slot="comment"] p,
shreddit-comment [slot="comment"] li,
comment-composer-host [contenteditable="true"],
comment-composer-host [contenteditable="true"] p,
comment-composer-host [contenteditable="true"] li,
comment-composer-host [contenteditable="true"] div,
comment-composer-host [contenteditable="true"] span,
comment-composer-host [role="textbox"],
comment-composer-host [role="textbox"] p,
comment-composer-host [role="textbox"] li,
comment-composer-host [role="textbox"] div,
comment-composer-host [role="textbox"] span,
comment-composer-host [data-lexical-editor="true"],
comment-composer-host [data-lexical-editor="true"] p,
comment-composer-host [data-lexical-editor="true"] li,
comment-composer-host [data-lexical-editor="true"] div,
comment-composer-host [data-lexical-editor="true"] span,
comment-composer-host textarea,
shreddit-composer [contenteditable="true"],
shreddit-composer [contenteditable="true"] p,
shreddit-composer [contenteditable="true"] li,
shreddit-composer [contenteditable="true"] div,
shreddit-composer [contenteditable="true"] span,
shreddit-composer [role="textbox"],
shreddit-composer [role="textbox"] p,
shreddit-composer [role="textbox"] li,
shreddit-composer [role="textbox"] div,
shreddit-composer [role="textbox"] span,
shreddit-composer [data-lexical-editor="true"],
shreddit-composer [data-lexical-editor="true"] p,
shreddit-composer [data-lexical-editor="true"] li,
shreddit-composer [data-lexical-editor="true"] div,
shreddit-composer [data-lexical-editor="true"] span,
shreddit-composer textarea,
shreddit-simple-composer [contenteditable="true"],
shreddit-simple-composer [contenteditable="true"] p,
shreddit-simple-composer [role="textbox"],
shreddit-simple-composer textarea,
shreddit-markdown-composer textarea,
reddit-rte [contenteditable="true"],
reddit-rte [contenteditable="true"] p,
reddit-rte [contenteditable="true"] li,
reddit-rte [contenteditable="true"] div,
reddit-rte [contenteditable="true"] span,
reddit-rte [role="textbox"],
reddit-rte [role="textbox"] p,
reddit-rte [role="textbox"] li,
reddit-rte [role="textbox"] div,
reddit-rte [role="textbox"] span,
reddit-rte [data-lexical-editor="true"],
reddit-rte [data-lexical-editor="true"] p,
reddit-rte [data-lexical-editor="true"] li,
reddit-rte [data-lexical-editor="true"] div,
reddit-rte [data-lexical-editor="true"] span {
  font-size: ${rd.commentFontSize}px !important;
  line-height: ${rd.commentLineHeight} !important;
}

comment-composer-host textarea::placeholder,
shreddit-composer textarea::placeholder,
shreddit-markdown-composer textarea::placeholder,
comment-composer-host [slot="placeholder"],
shreddit-composer [slot="placeholder"],
reddit-rte [slot="placeholder"],
comment-composer-host [data-placeholder]::before,
shreddit-composer [data-placeholder]::before,
reddit-rte [data-placeholder]::before {
  font-size: ${rd.commentFontSize}px !important;
  line-height: ${rd.commentLineHeight} !important;
}

#left-sidebar-container,
#left-sidebar-container *:not(svg):not(svg *):not(img):not(canvas),
#left-sidebar,
#left-sidebar *:not(svg):not(svg *):not(img):not(canvas),
reddit-sidebar-nav,
reddit-sidebar-nav *:not(svg):not(svg *):not(img):not(canvas) {
  font-size: ${rd.sidebarFontSize}px !important;
  line-height: ${rd.sidebarLineHeight} !important;
}`);
    }

    if (d.hideLeftSidebar) {
      chunks.push(`
#left-sidebar-container,
#left-sidebar,
reddit-sidebar-nav {
  display: none !important;
}

.grid-container {
  grid-template-columns: minmax(0, 1fr) !important;
}

#subgrid-container {
  grid-column: 1 / -1 !important;
  margin-left: auto !important;
  margin-right: auto !important;
}`);
    }

    if (d.hideRightSidebar) {
      chunks.push(`
#right-sidebar-container,
#right-sidebar-contents {
  display: none !important;
}

.main-container {
  grid-template-columns: minmax(0, 1fr) !important;
}`);
    }

    if (l.feedWidthEnabled) {
      const w = l.feedWidth;
      if (d.hideRightSidebar) {
        chunks.push(`
#subgrid-container {
  width: 100% !important;
  max-width: calc(${w}px + 48px) !important;
  margin-left: auto !important;
  margin-right: auto !important;
}

.main-container {
  grid-template-columns: minmax(0, ${w}px) !important;
  justify-content: center !important;
}`);
      } else {
        chunks.push(`
#subgrid-container {
  width: min(100%, calc(${w}px + 316px + 72px)) !important;
  max-width: 100% !important;
  margin-left: auto !important;
  margin-right: auto !important;
}

.main-container {
  grid-template-columns: minmax(0, ${w}px) 316px !important;
}`);
      }
    }

    if (d.hideJoinButtons) {
      chunks.push(`
shreddit-post shreddit-join-button,
shreddit-post [data-testid="join-button"],
shreddit-post faceplate-tracker[noun="join_subreddit"] {
  display: none !important;
}`);
    }

    if (d.hideAds) {
      chunks.push(`
shreddit-ad-post,
shreddit-ad-post + hr,
shreddit-comments-page-ad,
shreddit-feed-ad,
shreddit-dynamic-ad-link,
shreddit-post[is-promoted],
article:has(> shreddit-ad-post),
.promotedlink {
  display: none !important;
}`);
    }

    if (d.hidePromoCards) {
      chunks.push(`
community-highlight-carousel,
recent-posts,
shreddit-recent-posts,
shreddit-right-rail-recent-posts,
shreddit-recommended-communities,
pdp-community-recommendation,
div[slot="related-community-recommendation"],
shreddit-explore-carousel,
shreddit-feed-recommendation-carousel,
reddit-popular-feed-upsell,
shreddit-async-loader[bundlename*="recent_posts"],
shreddit-async-loader[bundlename*="recommended"],
faceplate-tracker[noun="related_community"],
faceplate-tracker[noun="promo"] {
  display: none !important;
}`);
    }

    if (d.hideAdvertiseButton) {
      chunks.push(`
header a[href*="ads.reddit.com"],
header a[href*="business.reddit.com"],
header [data-part="advertise"],
header #advertise-button,
header [aria-label*="Advertise" i],
header faceplate-tracker[noun*="advertise" i],
header rpl-tooltip:has(a[href*="ads.reddit.com"]),
header rpl-tooltip:has(a[href*="business.reddit.com"]),
header rpl-tooltip:has([aria-label*="Advertise" i]),
header rpl-tooltip:has([noun*="advertise" i]),
header span[data-part="advertise"],
reddit-header-large a[href*="ads.reddit.com"],
reddit-header-large [data-part="advertise"],
reddit-header-large [aria-label*="Advertise" i],
reddit-header-small a[href*="ads.reddit.com"],
reddit-header-small [data-part="advertise"],
reddit-header-small [aria-label*="Advertise" i],
shreddit-header a[href*="ads.reddit.com"],
shreddit-header [data-part="advertise"],
shreddit-header [aria-label*="Advertise" i] {
  display: none !important;
}`);
    }

    return chunks.join("\n");
  }

  function buildRedditCss(settings, isOldReddit) {
    const c = settings.colors;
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
.thing .title:visited, a.title:visited { color: ${c.textVisited} !important; }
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
${buildOldRedditExtraCss(settings)}`;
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
  --color-a-visited: ${c.textVisited} !important;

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

h1, h2, h3, h4, [slot="title"], [id^="post-title-"] {
  color: ${c.textBright} !important;
}

shreddit-post a[slot="title"]:visited,
shreddit-post [id^="post-title-"]:visited,
a[slot="title"]:visited {
  color: ${c.textVisited} !important;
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
${buildNewRedditExtraCss(settings)}`;
  }

  globalScope.RedditGruvbox = {
    STORAGE_KEY: "redditGruvboxSettings",
    COLOR_GROUPS,
    PRESETS,
    THREAD_COLORS,
    DEFAULT_LAYOUT,
    DEFAULT_READING,
    DEFAULT_DECLUTTER,
    LAYOUT_BOUNDS,
    READING_BOUNDS,
    DEFAULT_SETTINGS,
    MAX_CUSTOM_THEMES,
    MAX_THEME_NAME_LEN,
    isValidHex,
    normalizeHex,
    sanitizeThemeName,
    normalizeColors,
    normalizeCustomThemes,
    normalizeLayout,
    normalizeReading,
    normalizeDeclutter,
    normalizeSettings,
    buildRedditCss
  };
})(globalThis);
