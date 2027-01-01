const toggleButton = document.getElementById("toggle");
const statusTitle = document.getElementById("status-title");
const statusDescription = document.getElementById("status-description");
const errorText = document.getElementById("error");

function render(enabled) {
  toggleButton.disabled = false;
  toggleButton.setAttribute("aria-pressed", String(enabled));
  statusTitle.textContent = enabled ? "Đang bật" : "Đang tắt";
  statusDescription.textContent = enabled
    ? "Bộ lọc đang hoạt động trên YouTube"
    : "Quảng cáo không được lọc cho đến khi bật lại";
}

chrome.storage.local.get({ enabled: true }, (settings) => {
  render(settings.enabled !== false);
});

toggleButton.addEventListener("click", async () => {
  toggleButton.disabled = true;
  errorText.textContent = "";
  try {
    const { enabled } = await chrome.storage.local.get({ enabled: true });
    await chrome.storage.local.set({ enabled: !enabled });
    render(!enabled);
  } catch (error) {
    toggleButton.disabled = false;
    errorText.textContent = "Không lưu được cài đặt. Hãy thử tải lại Chrome.";
    console.error("[Chặn QC YouTube]", error);
  }
});
