(function () {
  "use strict";

  const api = globalThis.browser;
  const rgc = globalThis.RedditGruvbox;
  const ACTIVE_TAB_KEY = "rgcActiveTab";

  const enabledToggle = document.getElementById("enabledToggle");
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));

  // Colors tab
  const presetRow = document.getElementById("presetRow");
  const customThemesWrap = document.getElementById("customThemesWrap");
  const customThemeGrid = document.getElementById("customThemeGrid");
  const customThemeNameInput = document.getElementById("customThemeNameInput");
  const saveThemeBtn = document.getElementById("saveThemeBtn");
  const groupsContainer = document.getElementById("groupsContainer");

  // Layout tab
  const roundedEnabledToggle = document.getElementById("roundedEnabledToggle");
  const postRadiusRow = document.getElementById("postRadiusRow");
  const postRadiusSlider = document.getElementById("postRadiusSlider");
  const postRadiusValue = document.getElementById("postRadiusValue");
  const separateMediaRow = document.getElementById("separateMediaRow");
  const separateMediaRadiusToggle = document.getElementById("separateMediaRadiusToggle");
  const mediaRadiusRow = document.getElementById("mediaRadiusRow");
  const mediaRadiusSlider = document.getElementById("mediaRadiusSlider");
  const mediaRadiusValue = document.getElementById("mediaRadiusValue");
  const postGapSlider = document.getElementById("postGapSlider");
  const postGapValue = document.getElementById("postGapValue");
  const innerPaddingSlider = document.getElementById("innerPaddingSlider");
  const innerPaddingValue = document.getElementById("innerPaddingValue");
  const cardBorderEnabledToggle = document.getElementById("cardBorderEnabledToggle");
  const cardBorderWidthRow = document.getElementById("cardBorderWidthRow");
  const cardBorderWidthSlider = document.getElementById("cardBorderWidthSlider");
  const cardBorderWidthValue = document.getElementById("cardBorderWidthValue");
  const feedWidthEnabledToggle = document.getElementById("feedWidthEnabledToggle");
  const feedWidthRow = document.getElementById("feedWidthRow");
  const feedWidthSlider = document.getElementById("feedWidthSlider");
  const feedWidthValue = document.getElementById("feedWidthValue");
  const resetLayoutBtn = document.getElementById("resetLayoutBtn");

  // Reading tab
  const rainbowThreadLinesToggle = document.getElementById("rainbowThreadLinesToggle");
  const hoverHighlightToggle = document.getElementById("hoverHighlightToggle");
  const autoplayGifsToggle = document.getElementById("autoplayGifsToggle");
  const typographyEnabledToggle = document.getElementById("typographyEnabledToggle");
  const typographyFields = document.getElementById("typographyFields");
  const titleFontSizeSlider = document.getElementById("titleFontSizeSlider");
  const titleFontSizeValue = document.getElementById("titleFontSizeValue");
  const titleLineHeightSlider = document.getElementById("titleLineHeightSlider");
  const titleLineHeightValue = document.getElementById("titleLineHeightValue");
  const bodyFontSizeSlider = document.getElementById("bodyFontSizeSlider");
  const bodyFontSizeValue = document.getElementById("bodyFontSizeValue");
  const bodyLineHeightSlider = document.getElementById("bodyLineHeightSlider");
  const bodyLineHeightValue = document.getElementById("bodyLineHeightValue");
  const commentFontSizeSlider = document.getElementById("commentFontSizeSlider");
  const commentFontSizeValue = document.getElementById("commentFontSizeValue");
  const commentLineHeightSlider = document.getElementById("commentLineHeightSlider");
  const commentLineHeightValue = document.getElementById("commentLineHeightValue");
  const sidebarFontSizeSlider = document.getElementById("sidebarFontSizeSlider");
  const sidebarFontSizeValue = document.getElementById("sidebarFontSizeValue");
  const sidebarLineHeightSlider = document.getElementById("sidebarLineHeightSlider");
  const sidebarLineHeightValue = document.getElementById("sidebarLineHeightValue");
  const resetReadingBtn = document.getElementById("resetReadingBtn");

  // Declutter tab
  const enableNewRedditToggle = document.getElementById("enableNewRedditToggle");
  const enableOldRedditToggle = document.getElementById("enableOldRedditToggle");
  const hideLeftSidebarToggle = document.getElementById("hideLeftSidebarToggle");
  const hideRightSidebarToggle = document.getElementById("hideRightSidebarToggle");
  const hideJoinButtonsToggle = document.getElementById("hideJoinButtonsToggle");
  const hideAdsToggle = document.getElementById("hideAdsToggle");
  const hidePromoCardsToggle = document.getElementById("hidePromoCardsToggle");
  const hideAdvertiseButtonToggle = document.getElementById("hideAdvertiseButtonToggle");
  const resetDeclutterBtn = document.getElementById("resetDeclutterBtn");

  // Footer
  const exportBtn = document.getElementById("exportBtn");
  const importBtn = document.getElementById("importBtn");
  const importFile = document.getElementById("importFile");
  const resetBtn = document.getElementById("resetBtn");
  const statusMsg = document.getElementById("statusMsg");

  // Color popover
  const popover = document.getElementById("app-color-popover");
  const popoverCancelBtn = document.getElementById("colorPopoverCancel");
  const popoverDoneBtn = document.getElementById("colorPopoverDone");
  const popoverTitleEl = document.getElementById("colorPopoverTitle");
  const previewDot = document.getElementById("pickerPreviewDot");
  const shadeSlider = document.getElementById("customShadeSlider");
  const popoverHexInput = document.getElementById("customHexInput");
  const chips = popover ? Array.from(popover.querySelectorAll(".color-chip")) : [];

  let state = rgc.normalizeSettings(rgc.DEFAULT_SETTINGS);
  let statusTimer = null;
  let pendingDeleteName = null;
  let pendingDeleteTimer = null;

  const swatchButtons = new Map();
  const swatchPreviews = new Map();
  const swatchHexLabels = new Map();
  const presetButtons = new Map();
  const customPresetButtons = new Map();

  const typographySliders = [
    titleFontSizeSlider,
    titleLineHeightSlider,
    bodyFontSizeSlider,
    bodyLineHeightSlider,
    commentFontSizeSlider,
    commentLineHeightSlider,
    sidebarFontSizeSlider,
    sidebarLineHeightSlider
  ];

  const activeColorPicker = {
    activeButton: null,
    fieldKey: null,
    originalColor: "#d65d0e",
    originalPreset: "luciole",
    baseColor: "#d65d0e",
    currentColor: "#d65d0e",
    shade: 50
  };

  function setStatus(message) {
    statusMsg.textContent = message;
    if (statusTimer !== null) {
      clearTimeout(statusTimer);
    }
    statusTimer = setTimeout(() => {
      statusMsg.textContent = "";
      statusTimer = null;
    }, 2400);
  }

  async function saveState() {
    await api.storage.local.set({ [rgc.STORAGE_KEY]: state });
  }

  function setActiveTab(tabId, persist) {
    const valid = tabButtons.some((btn) => btn.dataset.tab === tabId);
    const nextTab = valid ? tabId : "colors";
    closePopover();

    for (const btn of tabButtons) {
      const isActive = btn.dataset.tab === nextTab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    }

    for (const panel of tabPanels) {
      const isActive = panel.dataset.tab === nextTab;
      panel.classList.toggle("active", isActive);
      panel.hidden = !isActive;
    }

    if (persist) {
      try {
        localStorage.setItem(ACTIVE_TAB_KEY, nextTab);
      } catch (_err) {
        // Ignore storage errors in restricted popup contexts.
      }
    }
  }

  function bindTabs() {
    tabButtons.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        setActiveTab(btn.dataset.tab, true);
      });

      btn.addEventListener("keydown", (e) => {
        let nextIdx = -1;
        if (e.key === "ArrowRight") {
          nextIdx = (idx + 1) % tabButtons.length;
        } else if (e.key === "ArrowLeft") {
          nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
        } else if (e.key === "Home") {
          nextIdx = 0;
        } else if (e.key === "End") {
          nextIdx = tabButtons.length - 1;
        }
        if (nextIdx >= 0) {
          e.preventDefault();
          const target = tabButtons[nextIdx];
          setActiveTab(target.dataset.tab, true);
          target.focus();
        }
      });
    });

    let savedTab = "colors";
    try {
      savedTab = localStorage.getItem(ACTIVE_TAB_KEY) || "colors";
    } catch (_err) {
      savedTab = "colors";
    }
    setActiveTab(savedTab, false);
  }

  function computeShade(baseHex, val) {
    const clean = rgc.normalizeHex(baseHex) || "#d65d0e";
    const num = parseInt(clean.slice(1), 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;

    let outR;
    let outG;
    let outB;
    if (val <= 50) {
      const factor = val / 50;
      outR = Math.round(r * factor);
      outG = Math.round(g * factor);
      outB = Math.round(b * factor);
    } else {
      const factor = (val - 50) / 50;
      outR = Math.round(r + (255 - r) * factor);
      outG = Math.round(g + (255 - g) * factor);
      outB = Math.round(b + (255 - b) * factor);
    }

    const toHex = (n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
    return "#" + toHex(outR) + toHex(outG) + toHex(outB);
  }

  function createTrashIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "12");
    svg.setAttribute("height", "12");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const top = document.createElementNS(ns, "polyline");
    top.setAttribute("points", "3 6 5 6 21 6");
    svg.appendChild(top);

    const body = document.createElementNS(ns, "path");
    body.setAttribute("d", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2");
    svg.appendChild(body);

    return svg;
  }

  function clearPendingDelete() {
    pendingDeleteName = null;
    if (pendingDeleteTimer !== null) {
      clearTimeout(pendingDeleteTimer);
      pendingDeleteTimer = null;
    }
  }

  function syncActivePresetButtons() {
    for (const [key, btn] of presetButtons.entries()) {
      btn.classList.toggle("active", state.preset === key);
    }
    for (const [name, btn] of customPresetButtons.entries()) {
      btn.classList.toggle("active", state.preset === "custom:" + name);
    }
  }

  function syncLayoutUi() {
    const l = rgc.normalizeLayout(state.layout);
    state.layout = l;

    roundedEnabledToggle.checked = l.roundedEnabled;
    postRadiusSlider.value = String(l.postRadius);
    postRadiusSlider.disabled = !l.roundedEnabled;
    postRadiusRow.classList.toggle("disabled", !l.roundedEnabled);
    postRadiusValue.textContent = l.postRadius + "px";

    separateMediaRadiusToggle.checked = l.separateMediaRadius;
    separateMediaRadiusToggle.disabled = !l.roundedEnabled;
    separateMediaRow.classList.toggle("disabled", !l.roundedEnabled);

    const mediaEnabled = l.roundedEnabled && l.separateMediaRadius;
    const displayMediaRadius = l.separateMediaRadius ? l.mediaRadius : l.postRadius;
    mediaRadiusSlider.value = String(displayMediaRadius);
    mediaRadiusSlider.disabled = !mediaEnabled;
    mediaRadiusRow.classList.toggle("disabled", !mediaEnabled);
    mediaRadiusValue.textContent = displayMediaRadius + "px";

    postGapSlider.value = String(l.postGap);
    postGapValue.textContent = l.postGap + "px";

    innerPaddingSlider.value = String(l.innerPadding);
    innerPaddingValue.textContent = l.innerPadding + "px";

    cardBorderEnabledToggle.checked = l.cardBorderEnabled;
    cardBorderWidthSlider.value = String(l.cardBorderWidth);
    cardBorderWidthSlider.disabled = !l.cardBorderEnabled;
    cardBorderWidthRow.classList.toggle("disabled", !l.cardBorderEnabled);
    cardBorderWidthValue.textContent = l.cardBorderWidth + "px";

    feedWidthEnabledToggle.checked = l.feedWidthEnabled;
    feedWidthSlider.value = String(l.feedWidth);
    feedWidthSlider.disabled = !l.feedWidthEnabled;
    feedWidthRow.classList.toggle("disabled", !l.feedWidthEnabled);
    feedWidthValue.textContent = l.feedWidth + "px";
  }

  function syncReadingUi() {
    const rd = rgc.normalizeReading(state.reading);
    state.reading = rd;

    rainbowThreadLinesToggle.checked = rd.rainbowThreadLines;
    hoverHighlightToggle.checked = rd.hoverHighlight;
    autoplayGifsToggle.checked = rd.autoplayGifs;

    typographyEnabledToggle.checked = rd.typographyEnabled;
    typographyFields.classList.toggle("disabled", !rd.typographyEnabled);
    for (const slider of typographySliders) {
      slider.disabled = !rd.typographyEnabled;
    }

    titleFontSizeSlider.value = String(rd.titleFontSize);
    titleFontSizeValue.textContent = rd.titleFontSize + "px";
    titleLineHeightSlider.value = String(rd.titleLineHeight);
    titleLineHeightValue.textContent = rd.titleLineHeight.toFixed(2);

    bodyFontSizeSlider.value = String(rd.bodyFontSize);
    bodyFontSizeValue.textContent = rd.bodyFontSize + "px";
    bodyLineHeightSlider.value = String(rd.bodyLineHeight);
    bodyLineHeightValue.textContent = rd.bodyLineHeight.toFixed(2);

    commentFontSizeSlider.value = String(rd.commentFontSize);
    commentFontSizeValue.textContent = rd.commentFontSize + "px";
    commentLineHeightSlider.value = String(rd.commentLineHeight);
    commentLineHeightValue.textContent = rd.commentLineHeight.toFixed(2);

    sidebarFontSizeSlider.value = String(rd.sidebarFontSize);
    sidebarFontSizeValue.textContent = rd.sidebarFontSize + "px";
    sidebarLineHeightSlider.value = String(rd.sidebarLineHeight);
    sidebarLineHeightValue.textContent = rd.sidebarLineHeight.toFixed(2);
  }

  function syncDeclutterUi() {
    const d = rgc.normalizeDeclutter(state.declutter);
    state.declutter = d;

    enableNewRedditToggle.checked = d.enableNewReddit;
    enableOldRedditToggle.checked = d.enableOldReddit;
    hideLeftSidebarToggle.checked = d.hideLeftSidebar;
    hideRightSidebarToggle.checked = d.hideRightSidebar;
    hideJoinButtonsToggle.checked = d.hideJoinButtons;
    hideAdsToggle.checked = d.hideAds;
    hidePromoCardsToggle.checked = d.hidePromoCards;
    hideAdvertiseButtonToggle.checked = d.hideAdvertiseButton;
  }

  function syncUi() {
    enabledToggle.checked = state.enabled;
    syncActivePresetButtons();
    for (const [key, preview] of swatchPreviews.entries()) {
      const val = state.colors[key];
      preview.style.backgroundColor = val;
      const hexLabel = swatchHexLabels.get(key);
      if (hexLabel) {
        hexLabel.textContent = val.toUpperCase();
      }
    }
    syncLayoutUi();
    syncReadingUi();
    syncDeclutterUi();
  }

  function renderCustomThemes() {
    customPresetButtons.clear();
    while (customThemeGrid.firstChild) {
      customThemeGrid.removeChild(customThemeGrid.firstChild);
    }

    const entries = Object.entries(state.customThemes || {});
    customThemesWrap.hidden = entries.length === 0;

    for (const [name, colors] of entries) {
      const wrap = document.createElement("div");
      wrap.className = "custom-preset-item";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn custom-preset-btn";
      btn.title = "Apply " + name;

      const swatch = document.createElement("span");
      swatch.className = "preset-swatch";
      swatch.style.background =
        "linear-gradient(135deg, " + colors.bgBase + " 50%, " + colors.accent + " 50%)";

      const nameSpan = document.createElement("span");
      nameSpan.className = "theme-name-text";
      nameSpan.textContent = name;

      btn.appendChild(swatch);
      btn.appendChild(nameSpan);

      btn.addEventListener("click", async () => {
        closePopover();
        state = {
          ...state,
          enabled: true,
          preset: "custom:" + name,
          colors: { ...colors }
        };
        syncUi();
        await saveState();
        setStatus("Applied " + name);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "theme-delete-btn";
      delBtn.title = "Delete " + name;
      delBtn.setAttribute("aria-label", "Delete theme " + name);
      if (pendingDeleteName === name) {
        delBtn.classList.add("confirm");
        delBtn.textContent = "?";
        delBtn.title = "Click again to delete " + name;
        delBtn.setAttribute("aria-label", "Confirm delete theme " + name);
      } else {
        delBtn.appendChild(createTrashIcon());
      }

      delBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        if (pendingDeleteName !== name) {
          clearPendingDelete();
          pendingDeleteName = name;
          renderCustomThemes();
          setStatus("Click again to delete " + name);
          pendingDeleteTimer = setTimeout(() => {
            clearPendingDelete();
            renderCustomThemes();
          }, 3000);
          return;
        }

        clearPendingDelete();
        const nextCustomThemes = { ...state.customThemes };
        delete nextCustomThemes[name];
        const nextPreset = state.preset === "custom:" + name ? "custom" : state.preset;
        state = {
          ...state,
          preset: nextPreset,
          customThemes: nextCustomThemes
        };
        renderCustomThemes();
        syncActivePresetButtons();
        await saveState();
        setStatus("Deleted " + name);
      });

      wrap.appendChild(btn);
      wrap.appendChild(delBtn);
      customThemeGrid.appendChild(wrap);
      customPresetButtons.set(name, btn);
    }

    syncActivePresetButtons();
  }

  function buildPresets() {
    for (const [key, preset] of Object.entries(rgc.PRESETS)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn";
      btn.textContent = preset.label;
      btn.addEventListener("click", async () => {
        closePopover();
        state = {
          ...state,
          enabled: true,
          preset: key,
          colors: { ...preset.colors }
        };
        syncUi();
        await saveState();
        setStatus("Applied " + preset.label + " preset");
      });
      presetButtons.set(key, btn);
      presetRow.appendChild(btn);
    }
  }

  function buildColorGroups() {
    for (const group of rgc.COLOR_GROUPS) {
      const section = document.createElement("section");
      section.className = "group";

      const heading = document.createElement("div");
      heading.className = "section-label";
      heading.textContent = group.label;
      section.appendChild(heading);

      for (const field of group.fields) {
        const row = document.createElement("div");
        row.className = "color-row";

        const label = document.createElement("span");
        label.className = "color-label";
        label.textContent = field.label;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "swatch-btn";
        btn.dataset.key = field.key;
        btn.dataset.label = field.label;
        btn.setAttribute("aria-label", "Pick color for " + field.label);

        const preview = document.createElement("span");
        preview.className = "swatch-preview";

        const hexLabel = document.createElement("span");
        hexLabel.className = "color-hex";

        btn.appendChild(preview);
        btn.appendChild(hexLabel);

        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (activeColorPicker.activeButton === btn && !popover.classList.contains("hidden")) {
            closePopover();
          } else {
            openPopover(btn);
          }
        });

        row.appendChild(label);
        row.appendChild(btn);
        section.appendChild(row);

        swatchButtons.set(field.key, btn);
        swatchPreviews.set(field.key, preview);
        swatchHexLabels.set(field.key, hexLabel);
      }

      groupsContainer.appendChild(section);
    }
  }

  function closePopover() {
    if (!popover) {
      return;
    }
    popover.classList.add("hidden");
    if (activeColorPicker.activeButton) {
      activeColorPicker.activeButton.classList.remove("active");
      activeColorPicker.activeButton = null;
    }
    activeColorPicker.fieldKey = null;
  }

  function positionPopover(btn) {
    const rect = btn.getBoundingClientRect();
    const popoverWidth = popover.offsetWidth || 344;
    const popoverHeight = popover.offsetHeight || 138;
    const margin = 8;

    let left = Math.round(rect.left + rect.width / 2 - popoverWidth / 2);
    if (left + popoverWidth > window.innerWidth - margin) {
      left = window.innerWidth - popoverWidth - margin;
    }
    if (left < margin) {
      left = margin;
    }

    let top = Math.round(rect.bottom + 6);
    if (top + popoverHeight > window.innerHeight - margin) {
      const aboveTop = Math.round(rect.top - popoverHeight - 6);
      top = aboveTop >= margin ? aboveTop : Math.max(margin, window.innerHeight - popoverHeight - margin);
    }

    popover.style.left = left + "px";
    popover.style.top = top + "px";
  }

  function openPopover(btn) {
    if (!popover) {
      return;
    }
    if (activeColorPicker.activeButton) {
      activeColorPicker.activeButton.classList.remove("active");
    }

    const fieldKey = btn.dataset.key;
    const label = btn.dataset.label || "Color Picker";
    const currentVal = rgc.normalizeHex(state.colors[fieldKey]) || "#d65d0e";

    activeColorPicker.activeButton = btn;
    activeColorPicker.fieldKey = fieldKey;
    activeColorPicker.originalColor = currentVal;
    activeColorPicker.originalPreset = state.preset;
    activeColorPicker.baseColor = currentVal;
    activeColorPicker.currentColor = currentVal;
    activeColorPicker.shade = 50;

    btn.classList.add("active");
    popoverTitleEl.textContent = label;
    previewDot.style.backgroundColor = currentVal;
    shadeSlider.value = "50";
    shadeSlider.style.background = "linear-gradient(to right, #000000 0%, " + currentVal + " 50%, #ffffff 100%)";
    popoverHexInput.value = currentVal.slice(1).toUpperCase();

    for (const chip of chips) {
      chip.classList.toggle("active", (chip.dataset.color || "").toLowerCase() === currentVal);
    }

    popover.classList.remove("hidden");
    positionPopover(btn);
  }

  function applyActiveColor(newHex, baseColor, shadeVal, nextPreset) {
    const cleanHex = rgc.normalizeHex(newHex) || "#1d2021";
    activeColorPicker.currentColor = cleanHex;
    if (baseColor) {
      activeColorPicker.baseColor = rgc.normalizeHex(baseColor) || cleanHex;
    }
    if (shadeVal !== undefined) {
      activeColorPicker.shade = shadeVal;
    }

    previewDot.style.backgroundColor = cleanHex;
    if (document.activeElement !== popoverHexInput) {
      popoverHexInput.value = cleanHex.slice(1).toUpperCase();
    }
    if (activeColorPicker.baseColor) {
      shadeSlider.style.background =
        "linear-gradient(to right, #000000 0%, " + activeColorPicker.baseColor + " 50%, #ffffff 100%)";
      if (document.activeElement !== shadeSlider && shadeVal !== undefined) {
        shadeSlider.value = String(shadeVal);
      }
    }

    const key = activeColorPicker.fieldKey;
    if (key) {
      state.colors[key] = cleanHex;
      state.preset = nextPreset !== undefined ? nextPreset : "custom";
      const preview = swatchPreviews.get(key);
      const hexLabel = swatchHexLabels.get(key);
      if (preview) {
        preview.style.backgroundColor = cleanHex;
      }
      if (hexLabel) {
        hexLabel.textContent = cleanHex.toUpperCase();
      }
      syncActivePresetButtons();
      saveState();
    }
  }

  function cancelAndRevert() {
    if (activeColorPicker.fieldKey) {
      applyActiveColor(
        activeColorPicker.originalColor,
        activeColorPicker.originalColor,
        50,
        activeColorPicker.originalPreset
      );
    }
    closePopover();
  }

  function bindPopoverEvents() {
    if (!popover) {
      return;
    }

    popoverCancelBtn.addEventListener("click", cancelAndRevert);
    popoverDoneBtn.addEventListener("click", closePopover);

    for (const chip of chips) {
      chip.addEventListener("click", (e) => {
        e.stopPropagation();
        const col = chip.dataset.color;
        for (const c of chips) {
          c.classList.remove("active");
        }
        chip.classList.add("active");
        applyActiveColor(col, col, 50);
      });
    }

    shadeSlider.addEventListener("input", () => {
      const val = parseInt(shadeSlider.value, 10);
      const shaded = computeShade(activeColorPicker.baseColor, val);
      applyActiveColor(shaded, activeColorPicker.baseColor, val);
    });

    popoverHexInput.addEventListener("input", () => {
      const cleaned = popoverHexInput.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
      popoverHexInput.value = cleaned.toUpperCase();
      if (cleaned.length === 6 || cleaned.length === 3) {
        const fullHex = rgc.normalizeHex(cleaned);
        if (fullHex) {
          for (const chip of chips) {
            chip.classList.toggle("active", (chip.dataset.color || "").toLowerCase() === fullHex);
          }
          applyActiveColor(fullHex, fullHex, 50);
        }
      }
    });

    document.addEventListener("pointerdown", (e) => {
      if (popover.classList.contains("hidden")) {
        return;
      }
      if (
        popover.contains(e.target) ||
        (activeColorPicker.activeButton && activeColorPicker.activeButton.contains(e.target))
      ) {
        return;
      }
      closePopover();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !popover.classList.contains("hidden")) {
        e.preventDefault();
        cancelAndRevert();
      }
    });

    window.addEventListener("scroll", () => {
      if (!popover.classList.contains("hidden") && activeColorPicker.activeButton) {
        positionPopover(activeColorPicker.activeButton);
      }
    }, { passive: true });
  }

  function updateLayout(patch, message) {
    state.layout = rgc.normalizeLayout({ ...state.layout, ...patch });
    syncLayoutUi();
    saveState();
    if (message) {
      setStatus(message);
    }
  }

  function updateReading(patch, message) {
    state.reading = rgc.normalizeReading({ ...state.reading, ...patch });
    syncReadingUi();
    saveState();
    if (message) {
      setStatus(message);
    }
  }

  function updateDeclutter(patch, message) {
    state.declutter = rgc.normalizeDeclutter({ ...state.declutter, ...patch });
    syncDeclutterUi();
    saveState();
    if (message) {
      setStatus(message);
    }
  }

  function bindLayoutEvents() {
    roundedEnabledToggle.addEventListener("change", () => {
      updateLayout(
        { roundedEnabled: roundedEnabledToggle.checked },
        roundedEnabledToggle.checked ? "Rounded corners enabled" : "Rounded corners disabled"
      );
    });

    postRadiusSlider.addEventListener("input", () => {
      const val = parseInt(postRadiusSlider.value, 10);
      const patch = { postRadius: val };
      if (!state.layout.separateMediaRadius) {
        patch.mediaRadius = val;
      }
      updateLayout(patch);
    });

    separateMediaRadiusToggle.addEventListener("change", () => {
      const sep = separateMediaRadiusToggle.checked;
      updateLayout(
        {
          separateMediaRadius: sep,
          mediaRadius: sep ? state.layout.mediaRadius : state.layout.postRadius
        },
        sep ? "Separate media roundness enabled" : "Media roundness linked to posts"
      );
    });

    mediaRadiusSlider.addEventListener("input", () => {
      updateLayout({ mediaRadius: parseInt(mediaRadiusSlider.value, 10) });
    });

    postGapSlider.addEventListener("input", () => {
      updateLayout({ postGap: parseInt(postGapSlider.value, 10) });
    });

    innerPaddingSlider.addEventListener("input", () => {
      updateLayout({ innerPadding: parseInt(innerPaddingSlider.value, 10) });
    });

    cardBorderEnabledToggle.addEventListener("change", () => {
      updateLayout(
        { cardBorderEnabled: cardBorderEnabledToggle.checked },
        cardBorderEnabledToggle.checked ? "Card border enabled" : "Card border disabled"
      );
    });

    cardBorderWidthSlider.addEventListener("input", () => {
      updateLayout({ cardBorderWidth: parseInt(cardBorderWidthSlider.value, 10) });
    });

    feedWidthEnabledToggle.addEventListener("change", () => {
      updateLayout(
        { feedWidthEnabled: feedWidthEnabledToggle.checked },
        feedWidthEnabledToggle.checked ? "Custom feed width enabled" : "Feed width reset to auto"
      );
    });

    feedWidthSlider.addEventListener("input", () => {
      updateLayout({ feedWidth: parseInt(feedWidthSlider.value, 10) });
    });

    resetLayoutBtn.addEventListener("click", () => {
      updateLayout({ ...rgc.DEFAULT_LAYOUT }, "Layout reset to defaults");
    });
  }

  function bindReadingEvents() {
    rainbowThreadLinesToggle.addEventListener("change", () => {
      updateReading(
        { rainbowThreadLines: rainbowThreadLinesToggle.checked },
        rainbowThreadLinesToggle.checked ? "Gruvbox thread lines enabled" : "Gruvbox thread lines disabled"
      );
    });

    hoverHighlightToggle.addEventListener("change", () => {
      updateReading(
        { hoverHighlight: hoverHighlightToggle.checked },
        hoverHighlightToggle.checked ? "Post hover highlight enabled" : "Post hover highlight disabled"
      );
    });

    autoplayGifsToggle.addEventListener("change", () => {
      updateReading(
        { autoplayGifs: autoplayGifsToggle.checked },
        autoplayGifsToggle.checked ? "GIF autoplay enabled" : "GIF autoplay disabled"
      );
    });

    typographyEnabledToggle.addEventListener("change", () => {
      updateReading(
        { typographyEnabled: typographyEnabledToggle.checked },
        typographyEnabledToggle.checked ? "Custom typography enabled" : "Typography reset to Reddit default"
      );
    });

    titleFontSizeSlider.addEventListener("input", () => {
      updateReading({ titleFontSize: parseInt(titleFontSizeSlider.value, 10) });
    });
    titleLineHeightSlider.addEventListener("input", () => {
      updateReading({ titleLineHeight: parseFloat(titleLineHeightSlider.value) });
    });

    bodyFontSizeSlider.addEventListener("input", () => {
      updateReading({ bodyFontSize: parseInt(bodyFontSizeSlider.value, 10) });
    });
    bodyLineHeightSlider.addEventListener("input", () => {
      updateReading({ bodyLineHeight: parseFloat(bodyLineHeightSlider.value) });
    });

    commentFontSizeSlider.addEventListener("input", () => {
      updateReading({ commentFontSize: parseInt(commentFontSizeSlider.value, 10) });
    });
    commentLineHeightSlider.addEventListener("input", () => {
      updateReading({ commentLineHeight: parseFloat(commentLineHeightSlider.value) });
    });

    sidebarFontSizeSlider.addEventListener("input", () => {
      updateReading({ sidebarFontSize: parseInt(sidebarFontSizeSlider.value, 10) });
    });
    sidebarLineHeightSlider.addEventListener("input", () => {
      updateReading({ sidebarLineHeight: parseFloat(sidebarLineHeightSlider.value) });
    });

    resetReadingBtn.addEventListener("click", () => {
      updateReading({ ...rgc.DEFAULT_READING }, "Reading settings reset to defaults");
    });
  }

  function bindDeclutterEvents() {
    enableNewRedditToggle.addEventListener("change", () => {
      updateDeclutter(
        { enableNewReddit: enableNewRedditToggle.checked },
        enableNewRedditToggle.checked ? "Enabled on New Reddit" : "Paused on New Reddit"
      );
    });

    enableOldRedditToggle.addEventListener("change", () => {
      updateDeclutter(
        { enableOldReddit: enableOldRedditToggle.checked },
        enableOldRedditToggle.checked ? "Enabled on Old Reddit" : "Paused on Old Reddit"
      );
    });

    hideLeftSidebarToggle.addEventListener("change", () => {
      updateDeclutter(
        { hideLeftSidebar: hideLeftSidebarToggle.checked },
        hideLeftSidebarToggle.checked ? "Left sidebar hidden" : "Left sidebar visible"
      );
    });

    hideRightSidebarToggle.addEventListener("change", () => {
      updateDeclutter(
        { hideRightSidebar: hideRightSidebarToggle.checked },
        hideRightSidebarToggle.checked ? "Right sidebar hidden" : "Right sidebar visible"
      );
    });

    hideJoinButtonsToggle.addEventListener("change", () => {
      updateDeclutter(
        { hideJoinButtons: hideJoinButtonsToggle.checked },
        hideJoinButtonsToggle.checked ? "Post Join buttons hidden" : "Post Join buttons visible"
      );
    });

    hideAdsToggle.addEventListener("change", () => {
      updateDeclutter(
        { hideAds: hideAdsToggle.checked },
        hideAdsToggle.checked ? "Promoted posts hidden" : "Promoted posts visible"
      );
    });

    hidePromoCardsToggle.addEventListener("change", () => {
      updateDeclutter(
        { hidePromoCards: hidePromoCardsToggle.checked },
        hidePromoCardsToggle.checked ? "Promo cards hidden" : "Promo cards visible"
      );
    });

    hideAdvertiseButtonToggle.addEventListener("change", () => {
      updateDeclutter(
        { hideAdvertiseButton: hideAdvertiseButtonToggle.checked },
        hideAdvertiseButtonToggle.checked ? "Advertise button hidden" : "Advertise button visible"
      );
    });

    resetDeclutterBtn.addEventListener("click", () => {
      updateDeclutter(
        { ...rgc.DEFAULT_DECLUTTER, hideAdvertiseButton: false },
        "All elements shown and sites enabled"
      );
    });
  }

  async function saveCustomTheme() {
    const name = rgc.sanitizeThemeName(customThemeNameInput.value);
    if (!name) {
      setStatus("Enter a valid custom theme name");
      customThemeNameInput.focus();
      return;
    }

    const exists = Object.prototype.hasOwnProperty.call(state.customThemes, name);
    if (!exists && Object.keys(state.customThemes).length >= rgc.MAX_CUSTOM_THEMES) {
      setStatus("Max " + rgc.MAX_CUSTOM_THEMES + " saved themes reached");
      return;
    }

    clearPendingDelete();
    state = {
      ...state,
      preset: "custom:" + name,
      customThemes: {
        ...state.customThemes,
        [name]: { ...state.colors }
      }
    };
    customThemeNameInput.value = "";
    renderCustomThemes();
    await saveState();
    setStatus((exists ? "Updated " : "Saved ") + name);
  }

  saveThemeBtn.addEventListener("click", saveCustomTheme);
  customThemeNameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      saveCustomTheme();
    }
  });

  enabledToggle.addEventListener("change", async () => {
    state.enabled = enabledToggle.checked;
    await saveState();
    setStatus(state.enabled ? "Theme enabled" : "Theme paused");
  });

  exportBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2) + "\n"], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "reddit-gruvbox-theme.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus("Exported theme JSON");
  });

  importBtn.addEventListener("click", () => {
    importFile.click();
  });

  importFile.addEventListener("change", async () => {
    const file = importFile.files && importFile.files[0];
    importFile.value = "";
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const hasImportedCustom =
        parsed &&
        typeof parsed === "object" &&
        parsed.customThemes &&
        typeof parsed.customThemes === "object" &&
        !Array.isArray(parsed.customThemes);
      const normalized = rgc.normalizeSettings(parsed);
      if (!hasImportedCustom) {
        normalized.customThemes = { ...state.customThemes };
      }
      state = normalized;
      clearPendingDelete();
      closePopover();
      renderCustomThemes();
      syncUi();
      await saveState();
      setStatus("Imported settings");
    } catch (_err) {
      setStatus("Invalid JSON theme file");
    }
  });

  resetBtn.addEventListener("click", async () => {
    clearPendingDelete();
    closePopover();
    state = {
      ...rgc.normalizeSettings(rgc.DEFAULT_SETTINGS),
      customThemes: { ...state.customThemes }
    };
    renderCustomThemes();
    syncUi();
    await saveState();
    setStatus("Reset all settings to defaults");
  });

  async function init() {
    buildPresets();
    buildColorGroups();
    bindPopoverEvents();
    bindTabs();
    bindLayoutEvents();
    bindReadingEvents();
    bindDeclutterEvents();
    const stored = await api.storage.local.get(rgc.STORAGE_KEY);
    state = rgc.normalizeSettings(stored[rgc.STORAGE_KEY] || rgc.DEFAULT_SETTINGS);
    renderCustomThemes();
    syncUi();
  }

  init();
})();
