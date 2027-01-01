(() => {
  "use strict";

  const ROOT_CLASS = "cqyt-enabled";
  const SKIP_SELECTORS = [
    ".ytp-skip-ad-button",
    ".ytp-ad-skip-button",
    ".ytp-ad-skip-button-modern",
    ".ytp-ad-skip-button-slot button",
    ".ytp-ad-skip-button-container button",
    "ytm-ad-skip-button button",
    "button[id^='skip-button']"
  ].join(",");

  let enabled = true;
  let observer = null;
  let framePending = false;
  const clickedButtons = new WeakSet();

  function sendPageSetting() {
    window.postMessage({
      source: "chan-qc-youtube",
      type: "SET_ENABLED",
      enabled
    }, location.origin);
  }

  function isAdShowing(player) {
    return Boolean(player && (
      player.classList.contains("ad-showing") ||
      player.classList.contains("ad-interrupting")
    ));
  }

  function trySkipAd() {
    framePending = false;
    if (!enabled) return;

    const player = document.querySelector("#movie_player.html5-video-player, .html5-video-player");
    if (!isAdShowing(player)) return;

    const button = player.querySelector(SKIP_SELECTORS);
    if (!button || clickedButtons.has(button)) return;
    if (button.disabled || button.getAttribute("aria-disabled") === "true") return;
    if (button.getClientRects().length === 0) return;

    clickedButtons.add(button);
    button.click();
  }

  function scheduleSkip() {
    if (!enabled || framePending) return;
    framePending = true;
    requestAnimationFrame(trySkipAd);
  }

  function setEnabled(nextValue) {
    enabled = Boolean(nextValue);
    document.documentElement?.classList.toggle(ROOT_CLASS, enabled);
    sendPageSetting();

    if (enabled) {
      if (!observer && document.documentElement) {
        observer = new MutationObserver(scheduleSkip);
      }
      if (observer) {
        try {
          observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["class", "disabled", "aria-disabled"]
          });
        } catch (_) { /* Trang đang được thay thế; sự kiện điều hướng sẽ thử lại. */ }
      }
      scheduleSkip();
    } else if (observer) {
      observer.disconnect();
    }
  }

  chrome.storage.local.get({ enabled: true }, (settings) => {
    setEnabled(settings.enabled !== false);
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && changes.enabled) {
      setEnabled(changes.enabled.newValue !== false);
    }
  });

  document.addEventListener("yt-navigate-finish", scheduleSkip, true);
  document.addEventListener("yt-page-data-updated", scheduleSkip, true);
  document.addEventListener("loadedmetadata", scheduleSkip, true);
})();
