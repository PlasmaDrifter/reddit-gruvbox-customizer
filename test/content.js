(function () {
  "use strict";

  const api = globalThis.browser;
  const rgc = globalThis.RedditGruvbox;
  const STYLE_ID = "rgc-gruvbox-style";
  const isOldReddit = location.hostname === "old.reddit.com";

  function applySettings(raw) {
    const settings = rgc.normalizeSettings(raw);
    const existing = document.getElementById(STYLE_ID);
    if (
      !settings.enabled ||
      (isOldReddit && !settings.declutter.enableOldReddit) ||
      (!isOldReddit && !settings.declutter.enableNewReddit)
    ) {
      if (existing) {
        existing.remove();
      }
      return;
    }

    const css = rgc.buildRedditCss(settings, isOldReddit);
    if (existing) {
      existing.textContent = css;
      return;
    }

    const styleEl = document.createElement("style");
    styleEl.id = STYLE_ID;
    styleEl.textContent = css;
    const mount = document.head || document.documentElement;
    if (mount) {
      mount.appendChild(styleEl);
    }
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
