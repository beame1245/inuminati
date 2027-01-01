// Đồng bộ công tắc với bộ lọc mạng tĩnh của Chrome.
const RULESET_ID = "youtube_ads";

async function applyRulesetState(enabled) {
  try {
    const active = await chrome.declarativeNetRequest.getEnabledRulesets();
    const isActive = active.includes(RULESET_ID);

    if (enabled && !isActive) {
      await chrome.declarativeNetRequest.updateEnabledRulesets({
        enableRulesetIds: [RULESET_ID]
      });
    } else if (!enabled && isActive) {
      await chrome.declarativeNetRequest.updateEnabledRulesets({
        disableRulesetIds: [RULESET_ID]
      });
    }
  } catch (error) {
    console.warn("[Chặn QC YouTube] Không thể cập nhật bộ lọc mạng:", error);
  }
}

async function syncFromStorage() {
  const { enabled } = await chrome.storage.local.get({ enabled: true });
  await applyRulesetState(Boolean(enabled));
}

chrome.runtime.onInstalled.addListener(() => {
  void syncFromStorage();
});

chrome.runtime.onStartup.addListener(() => {
  void syncFromStorage();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes.enabled) {
    void applyRulesetState(Boolean(changes.enabled.newValue));
  }
});

// Đồng bộ cả khi service worker được Chrome đánh thức lại.
void syncFromStorage();
