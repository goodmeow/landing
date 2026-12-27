(function () {
  "use strict";

  var root = document.documentElement;
  var storageKey = "folio-theme";
  var validThemes = [
    "lavender-press",
    "newsprint",
    "night-edition",
    "gazette-mono",
    "swiss-poster",
    "forest-ochre",
    "riso-pastel",
  ];

  function applyTheme(theme) {
    if (validThemes.indexOf(theme) === -1) return;
    root.classList.add("theme-fading");
    root.dataset.theme = theme;
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch (error) {
      /* Storage can be blocked; the in-page theme still applies. */
    }
    window.setTimeout(function () {
      root.classList.remove("theme-fading");
    }, 400);
  }

  var dialog = document.getElementById("fe-theme-dialog");
  var radios = dialog
    ? dialog.querySelectorAll('input[name="folio-theme"]')
    : [];
  var currentTheme = root.dataset.theme || "lavender-press";

  Array.prototype.forEach.call(radios, function (radio) {
    radio.checked = radio.value === currentTheme;
    radio.addEventListener("change", function () {
      if (radio.checked) applyTheme(radio.value);
    });
  });

  if (dialog) {
    var openButtons = document.querySelectorAll("[data-theme-open]");
    var closeButtons = document.querySelectorAll("[data-theme-close]");

    Array.prototype.forEach.call(openButtons, function (button) {
      button.addEventListener("click", function () {
        if (typeof dialog.showModal === "function") {
          if (!dialog.open) dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
      });
    });

    Array.prototype.forEach.call(closeButtons, function (button) {
      button.addEventListener("click", function () {
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
      });
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
      }
    });
  }

  var progress = document.querySelector("[data-theme-progress]");

  function updateAnnouncementOffset() {
    var bar = document.querySelector(
      "#announcement-bar-root .gh-announcement-bar"
    );
    var offset = 0;
    if (bar) {
      var rect = bar.getBoundingClientRect();
      offset = Math.max(0, Math.min(rect.bottom, rect.height));
    }
    root.style.setProperty("--fe-band-top", offset + "px");
  }

  function updateProgress() {
    updateAnnouncementOffset();
    if (!progress) return;
    var max = root.scrollHeight - window.innerHeight;
    var ratio =
      max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = "scaleX(" + ratio + ")";
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  window.addEventListener("load", updateProgress);

  if (window.MutationObserver) {
    new MutationObserver(updateAnnouncementOffset).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style"],
    });
  }

  updateProgress();
})();
