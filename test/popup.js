(function () {
  "use strict";

  const api = globalThis.browser;
  const rgc = globalThis.RedditGruvbox;

  const enabledToggle = document.getElementById("enabledToggle");
  const presetRow = document.getElementById("presetRow");
  const customThemesWrap = document.getElementById("customThemesWrap");
  const customThemeGrid = document.getElementById("customThemeGrid");
  const customThemeNameInput = document.getElementById("customThemeNameInput");
  const saveThemeBtn = document.getElementById("saveThemeBtn");
  const roundedEnabledToggle = document.getElementById("roundedEnabledToggle");
  const roundedSliderRow = document.getElementById("roundedSliderRow");
  const roundedRadiusSlider = document.getElementById("roundedRadiusSlider");
  const roundedRadiusValue = document.getElementById("roundedRadiusValue");
  const groupsContainer = document.getElementById("groupsContainer");
  const exportBtn = document.getElementById("exportBtn");
  const importBtn = document.getElementById("importBtn");
  const importFile = document.getElementById("importFile");
  const resetBtn = document.getElementById("resetBtn");
  const statusMsg = document.getElementById("statusMsg");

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

  function syncUi() {
    enabledToggle.checked = state.enabled;
    const rc = rgc.normalizeRoundedCorners(state.roundedCorners);
    state.roundedCorners = rc;
    roundedEnabledToggle.checked = rc.enabled;
    roundedRadiusSlider.value = String(rc.radius);
    roundedRadiusSlider.disabled = !rc.enabled;
    roundedSliderRow.classList.toggle("disabled", !rc.enabled);
    roundedRadiusValue.textContent = rc.radius + "px";
    syncActivePresetButtons();
    for (const [key, preview] of swatchPreviews.entries()) {
      const val = state.colors[key];
      preview.style.backgroundColor = val;
      const hexLabel = swatchHexLabels.get(key);
      if (hexLabel) {
        hexLabel.textContent = val.toUpperCase();
      }
    }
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
    const popoverWidth = popover.offsetWidth || 336;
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

  roundedEnabledToggle.addEventListener("change", async () => {
    state.roundedCorners = rgc.normalizeRoundedCorners({
      ...state.roundedCorners,
      enabled: roundedEnabledToggle.checked
    });
    syncUi();
    await saveState();
    setStatus(state.roundedCorners.enabled ? "Rounded corners enabled" : "Rounded corners disabled");
  });

  roundedRadiusSlider.addEventListener("input", () => {
    const val = parseInt(roundedRadiusSlider.value, 10);
    state.roundedCorners = rgc.normalizeRoundedCorners({
      ...state.roundedCorners,
      radius: val
    });
    roundedRadiusValue.textContent = state.roundedCorners.radius + "px";
    saveState();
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
      setStatus("Imported theme");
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
    setStatus("Reset to Luciole Gruvbox Dark");
  });

  async function init() {
    buildPresets();
    buildColorGroups();
    bindPopoverEvents();
    const stored = await api.storage.local.get(rgc.STORAGE_KEY);
    state = rgc.normalizeSettings(stored[rgc.STORAGE_KEY] || rgc.DEFAULT_SETTINGS);
    renderCustomThemes();
    syncUi();
  }

  init();
})();
