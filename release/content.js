(function () {
  "use strict";

  const api = globalThis.browser;
  const rgc = globalThis.RedditGruvbox;
  const STYLE_ID = "rgc-gruvbox-style";
  const SIDEBAR_SHADOW_STYLE_ID = "rgc-sidebar-font-style";
  const SIDEBAR_ROOT_SELECTOR = "#left-sidebar-container, #left-sidebar, reddit-sidebar-nav";
  const COMPOSER_SHADOW_STYLE_ID = "rgc-composer-font-style";
  const COMPOSER_ROOT_SELECTOR = [
    "comment-composer-host",
    "shreddit-composer",
    "shreddit-simple-composer",
    "shreddit-markdown-composer",
    "reddit-rte",
    'faceplate-textarea-input[data-testid="trigger-button"]',
    'faceplate-textarea-input[aria-label*="comment" i]',
    "shreddit-comment faceplate-textarea-input"
  ].join(", ");
  const isOldReddit = location.hostname === "old.reddit.com";
  const GIF_PLAYER_SELECTOR = isOldReddit
    ? "video[loop], video.media-element"
    : [
        "shreddit-player[gif]",
        'shreddit-player[post-type="gif"]',
        "shreddit-player-2[gif]",
        'shreddit-player-2[post-type="gif"]',
        'shreddit-post[post-type="gif"] shreddit-player',
        'shreddit-post[post-type="gif"] shreddit-player-2',
        'shreddit-post[post-type="gif"] video'
      ].join(", ");

  let gifAutoplayActive = false;
  let gifIntersectionObserver = null;
  let gifMutationObserver = null;
  let gifPollTimer = null;
  let sidebarShadowObserver = null;
  let sidebarFontCss = "";
  const sidebarShadowRoots = new Set();
  let composerShadowObserver = null;
  let composerFontCss = "";
  let composerEventsBound = false;
  const composerShadowRoots = new Set();
  const observedGifEls = new WeakSet();
  const visibleGifEls = new Set();
  const boundVideoEls = new WeakSet();
  const userPausedGifEls = new WeakSet();

  function getGifVideo(el) {
    if (!el) {
      return null;
    }
    if (el.tagName === "VIDEO") {
      return el;
    }
    if (el.shadowRoot) {
      return el.shadowRoot.querySelector("video");
    }
    return el.querySelector("video");
  }

  function isElementInViewport(el) {
    if (!el || !el.isConnected) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return false;
    }
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    return rect.bottom > 0 && rect.top < vh;
  }

  function bindVideoRetryListeners(el, video) {
    if (!video || boundVideoEls.has(video)) {
      return;
    }
    boundVideoEls.add(video);
    const retry = () => {
      if (gifAutoplayActive && visibleGifEls.has(el)) {
        tryPlayGif(el);
      }
    };
    video.addEventListener("loadedmetadata", retry, { passive: true });
    video.addEventListener("canplay", retry, { passive: true });
  }

  function tryPlayGif(el) {
    if (!gifAutoplayActive || userPausedGifEls.has(el)) {
      return;
    }

    if (el.tagName !== "VIDEO" && typeof el.setAttribute === "function") {
      if (!el.hasAttribute("autoplay")) {
        el.setAttribute("autoplay", "");
      }
    }

    const video = getGifVideo(el);
    if (video) {
      bindVideoRetryListeners(el, video);
      video.muted = true;
      video.loop = true;
      video.playsInline = true;

      // If Reddit has not yet copied the player's src onto the shadow <video>, do it now.
      const playerSrc = el.getAttribute && el.getAttribute("src");
      if (playerSrc && !video.getAttribute("src") && !video.currentSrc) {
        video.setAttribute("src", playerSrc);
        if (typeof video.load === "function") {
          video.load();
        }
      }

      if (video.paused) {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      }
    }

    if (el.tagName !== "VIDEO" && typeof el.play === "function") {
      try {
        const playerPromise = el.play();
        if (playerPromise && typeof playerPromise.catch === "function") {
          playerPromise.catch(() => {});
        }
      } catch (_err) {
        // Ignore custom-element play errors before hydration completes.
      }
    }
  }

  function pauseGif(el) {
    userPausedGifEls.delete(el);
    const video = getGifVideo(el);
    if (video && !video.paused) {
      video.pause();
    }
  }

  function observeGifElement(el) {
    if (!el || !gifIntersectionObserver || observedGifEls.has(el)) {
      return;
    }
    observedGifEls.add(el);
    el.addEventListener("click", () => {
      const video = getGifVideo(el);
      if (video && !video.paused) {
        userPausedGifEls.add(el);
      } else {
        userPausedGifEls.delete(el);
      }
    }, { passive: true });
    gifIntersectionObserver.observe(el);
    if (isElementInViewport(el)) {
      visibleGifEls.add(el);
      tryPlayGif(el);
    }
  }

  function scanGifElements(root) {
    if (!gifIntersectionObserver || !root || !root.querySelectorAll) {
      return;
    }
    if (root.matches && root.matches(GIF_PLAYER_SELECTOR)) {
      observeGifElement(root);
    }
    const found = root.querySelectorAll(GIF_PLAYER_SELECTOR);
    for (const el of found) {
      observeGifElement(el);
    }
  }

  function retryVisibleGifs() {
    if (!gifAutoplayActive) {
      return;
    }
    for (const el of visibleGifEls) {
      if (!el.isConnected) {
        visibleGifEls.delete(el);
        continue;
      }
      if (!isElementInViewport(el)) {
        visibleGifEls.delete(el);
        pauseGif(el);
        continue;
      }
      const video = getGifVideo(el);
      if (!video || video.paused) {
        tryPlayGif(el);
      }
    }
  }

  function stopGifAutoplay() {
    gifAutoplayActive = false;
    visibleGifEls.clear();
    if (gifIntersectionObserver) {
      gifIntersectionObserver.disconnect();
      gifIntersectionObserver = null;
    }
    if (gifMutationObserver) {
      gifMutationObserver.disconnect();
      gifMutationObserver = null;
    }
    if (gifPollTimer !== null) {
      clearInterval(gifPollTimer);
      gifPollTimer = null;
    }
  }

  function startGifAutoplay() {
    if (gifAutoplayActive || typeof IntersectionObserver !== "function") {
      return;
    }
    gifAutoplayActive = true;
    gifIntersectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          visibleGifEls.add(entry.target);
          tryPlayGif(entry.target);
        } else {
          visibleGifEls.delete(entry.target);
          pauseGif(entry.target);
        }
      }
    }, { threshold: 0.01 });

    scanGifElements(document);

    if (typeof MutationObserver === "function" && document.documentElement) {
      gifMutationObserver = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === 1) {
              scanGifElements(node);
            }
          }
        }
      });
      gifMutationObserver.observe(document.documentElement, {
        childList: true,
        subtree: true
      });
    }

    // Retry visible GIF players that hydrate their shadow <video> or src asynchronously.
    gifPollTimer = setInterval(retryVisibleGifs, 600);
  }

  function syncGifAutoplay(enabled) {
    if (enabled) {
      startGifAutoplay();
      scanGifElements(document);
      retryVisibleGifs();
    } else {
      stopGifAutoplay();
    }
  }

  function buildSidebarShadowCss(reading) {
    return `
:host,
*:not(svg):not(svg *):not(img):not(canvas) {
  font-size: ${reading.sidebarFontSize}px !important;
  line-height: ${reading.sidebarLineHeight} !important;
}
`;
  }

  function buildComposerShadowCss(reading) {
    const size = reading.commentFontSize;
    const lineHeight = reading.commentLineHeight;
    const minLinePx = Math.ceil(size * lineHeight);
    return `
.text-area-wrapper {
  --textarea-minheight: ${minLinePx}px !important;
  min-height: ${minLinePx}px !important;
}

textarea,
[contenteditable="true"],
[contenteditable="true"] p,
[contenteditable="true"] li,
[contenteditable="true"] div,
[contenteditable="true"] span,
[role="textbox"],
[role="textbox"] p,
[role="textbox"] li,
[role="textbox"] div,
[role="textbox"] span,
[data-lexical-editor="true"],
[data-lexical-editor="true"] p,
[data-lexical-editor="true"] li,
[data-lexical-editor="true"] div,
[data-lexical-editor="true"] span {
  font-size: ${size}px !important;
  line-height: ${lineHeight} !important;
}

textarea {
  min-height: ${minLinePx}px !important;
}

textarea::placeholder,
[slot="placeholder"],
[data-placeholder]::before {
  font-size: ${size}px !important;
  line-height: ${lineHeight} !important;
}
`;
  }

  function applyShadowStylesInTree(root, styleId, cssText, trackedSet) {
    if (!root || !cssText || !root.querySelectorAll) {
      return;
    }
    if (root.shadowRoot) {
      injectShadowStyle(root.shadowRoot, styleId, cssText, trackedSet);
    }
    const elements = root.querySelectorAll("*");
    for (const el of elements) {
      if (el.shadowRoot) {
        injectShadowStyle(el.shadowRoot, styleId, cssText, trackedSet);
      }
    }
  }

  function injectShadowStyle(shadowRoot, styleId, cssText, trackedSet) {
    if (!shadowRoot || !cssText) {
      return;
    }
    trackedSet.add(shadowRoot);
    let styleEl = shadowRoot.getElementById ? shadowRoot.getElementById(styleId) : null;
    if (!styleEl) {
      styleEl = shadowRoot.querySelector("#" + styleId);
    }
    if (styleEl) {
      styleEl.textContent = cssText;
    } else {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.textContent = cssText;
      shadowRoot.appendChild(styleEl);
    }
    applyShadowStylesInTree(shadowRoot, styleId, cssText, trackedSet);
  }

  function clearShadowStyles(styleId, trackedSet) {
    for (const sr of trackedSet) {
      const existing = sr.querySelector("#" + styleId);
      if (existing) {
        existing.remove();
      }
    }
    trackedSet.clear();
  }

  function clearSidebarShadowStyles() {
    sidebarFontCss = "";
    if (sidebarShadowObserver) {
      sidebarShadowObserver.disconnect();
      sidebarShadowObserver = null;
    }
    clearShadowStyles(SIDEBAR_SHADOW_STYLE_ID, sidebarShadowRoots);
  }

  function clearComposerShadowStyles() {
    composerFontCss = "";
    if (composerShadowObserver) {
      composerShadowObserver.disconnect();
      composerShadowObserver = null;
    }
    clearShadowStyles(COMPOSER_SHADOW_STYLE_ID, composerShadowRoots);
  }

  function scanComposerNodesIn(node) {
    if (!composerFontCss || !node || node.nodeType !== 1) {
      return;
    }
    if (node.closest && node.closest(COMPOSER_ROOT_SELECTOR)) {
      applyShadowStylesInTree(node, COMPOSER_SHADOW_STYLE_ID, composerFontCss, composerShadowRoots);
      return;
    }
    if (node.matches && node.matches(COMPOSER_ROOT_SELECTOR)) {
      applyShadowStylesInTree(node, COMPOSER_SHADOW_STYLE_ID, composerFontCss, composerShadowRoots);
    }
    if (node.querySelectorAll) {
      const matches = node.querySelectorAll(COMPOSER_ROOT_SELECTOR);
      for (const el of matches) {
        applyShadowStylesInTree(el, COMPOSER_SHADOW_STYLE_ID, composerFontCss, composerShadowRoots);
      }
    }
  }

  function bindComposerInteractionRescan() {
    if (composerEventsBound) {
      return;
    }
    composerEventsBound = true;
    const rescan = (e) => {
      if (!composerFontCss || !e.target) {
        return;
      }
      const target = e.target;
      const host = target.closest ? target.closest(COMPOSER_ROOT_SELECTOR) : null;
      if (host) {
        applyShadowStylesInTree(host, COMPOSER_SHADOW_STYLE_ID, composerFontCss, composerShadowRoots);
      }
    };
    document.addEventListener("focusin", rescan, { capture: true, passive: true });
    document.addEventListener("click", rescan, { passive: true });
  }

  function syncSidebarShadowTypography(enabled, reading) {
    if (isOldReddit || !enabled) {
      clearSidebarShadowStyles();
      return;
    }
    sidebarFontCss = buildSidebarShadowCss(reading);
    const roots = document.querySelectorAll(SIDEBAR_ROOT_SELECTOR);
    for (const root of roots) {
      applyShadowStylesInTree(root, SIDEBAR_SHADOW_STYLE_ID, sidebarFontCss, sidebarShadowRoots);
    }
    if (!sidebarShadowObserver && typeof MutationObserver === "function" && document.documentElement) {
      sidebarShadowObserver = new MutationObserver((mutations) => {
        if (!sidebarFontCss) {
          return;
        }
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === 1 && node.closest && node.closest(SIDEBAR_ROOT_SELECTOR)) {
              applyShadowStylesInTree(node, SIDEBAR_SHADOW_STYLE_ID, sidebarFontCss, sidebarShadowRoots);
            }
          }
        }
      });
      sidebarShadowObserver.observe(document.documentElement, {
        childList: true,
        subtree: true
      });
    }
  }

  function syncComposerShadowTypography(enabled, reading) {
    if (isOldReddit || !enabled) {
      clearComposerShadowStyles();
      return;
    }
    composerFontCss = buildComposerShadowCss(reading);
    const roots = document.querySelectorAll(COMPOSER_ROOT_SELECTOR);
    for (const root of roots) {
      applyShadowStylesInTree(root, COMPOSER_SHADOW_STYLE_ID, composerFontCss, composerShadowRoots);
    }
    bindComposerInteractionRescan();
    if (!composerShadowObserver && typeof MutationObserver === "function" && document.documentElement) {
      composerShadowObserver = new MutationObserver((mutations) => {
        if (!composerFontCss) {
          return;
        }
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === 1) {
              scanComposerNodesIn(node);
            }
          }
        }
      });
      composerShadowObserver.observe(document.documentElement, {
        childList: true,
        subtree: true
      });
    }
  }

  function applySettings(raw) {
    const settings = rgc.normalizeSettings(raw);
    const existing = document.getElementById(STYLE_ID);
    const siteEnabled = isOldReddit
      ? settings.declutter.enableOldReddit
      : settings.declutter.enableNewReddit;

    if (!settings.enabled || !siteEnabled) {
      if (existing) {
        existing.remove();
      }
      syncGifAutoplay(false);
      syncSidebarShadowTypography(false, settings.reading);
      syncComposerShadowTypography(false, settings.reading);
      return;
    }

    const css = rgc.buildRedditCss(settings, isOldReddit);
    if (existing) {
      existing.textContent = css;
    } else {
      const styleEl = document.createElement("style");
      styleEl.id = STYLE_ID;
      styleEl.textContent = css;
      const mount = document.head || document.documentElement;
      if (mount) {
        mount.appendChild(styleEl);
      }
    }

    syncGifAutoplay(settings.reading.autoplayGifs);
    syncSidebarShadowTypography(settings.reading.typographyEnabled, settings.reading);
    syncComposerShadowTypography(settings.reading.typographyEnabled, settings.reading);
  }

  async function init() {
    try {
      const stored = await api.storage.local.get(rgc.STORAGE_KEY);
      applySettings(stored[rgc.STORAGE_KEY] || rgc.DEFAULT_SETTINGS);
    } catch (_err) {
      applySettings(rgc.DEFAULT_SETTINGS);
    }
  }

  api.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && changes[rgc.STORAGE_KEY]) {
      applySettings(changes[rgc.STORAGE_KEY].newValue);
    }
  });

  if (document.documentElement) {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  }
})();
