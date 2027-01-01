// Chạy trong MAIN world để quan sát dữ liệu mà player YouTube đọc được.
// Chỉ xử lý payload có dấu hiệu là dữ liệu player; không sửa mọi JSON trên trang.
(() => {
  "use strict";

  let enabled = true;
  const AD_HINT = /"(?:adPlacements|playerAds|adSlots|playerResponse)"/;
  const AD_FIELDS = ["adPlacements", "playerAds", "adSlots", "adPlacementConfig"];

  function isObject(value) {
    return value !== null && typeof value === "object";
  }

  function looksLikePlayer(value) {
    return isObject(value) && (
      "videoDetails" in value ||
      "streamingData" in value ||
      "playabilityStatus" in value ||
      "adPlacements" in value ||
      "playerAds" in value ||
      "adSlots" in value
    );
  }

  function cleanPlayer(value) {
    if (!isObject(value)) return value;

    if (Array.isArray(value)) {
      for (const item of value) cleanPlayer(item);
      return value;
    }

    if (looksLikePlayer(value)) {
      for (const field of AD_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(value, field)) {
          delete value[field];
        }
      }

      const renderers = value.auxiliaryUi?.messageRenderers;
      if (isObject(renderers)) {
        delete renderers.bkaEnforcementMessageViewModel;
        delete renderers.enforcementMessageViewModel;
      }
    }

    // Một số phản hồi /next bọc player response ở các lớp con này.
    if (isObject(value.playerResponse)) cleanPlayer(value.playerResponse);
    if (isObject(value.response)) cleanPlayer(value.response);
    return value;
  }

  function isPlayerEndpoint(url) {
    return typeof url === "string" && /\/youtubei\/v1\/(?:player|next)(?:[/?]|$)/.test(url);
  }

  // Cài listener trước khi YouTube khởi tạo player.
  window.addEventListener("message", (event) => {
    if (event.source !== window || !event.data) return;
    if (event.data.source !== "chan-qc-youtube" || event.data.type !== "SET_ENABLED") return;
    enabled = Boolean(event.data.enabled);
  });

  // Làm sạch object được parse từ JSON khi chuỗi có dấu hiệu chứa player response.
  try {
    const nativeParse = JSON.parse;
    JSON.parse = function parseWithAdCleanup(text, reviver) {
      const result = nativeParse.apply(this, arguments);
      if (enabled && typeof text === "string" && AD_HINT.test(text)) {
        try { cleanPlayer(result); } catch (_) { /* Giữ nguyên luồng parse của trang. */ }
      }
      return result;
    };
  } catch (_) {
    // Nếu trang hoặc trình duyệt khóa thuộc tính, lớp lọc khác vẫn hoạt động.
  }

  // Response.json xử lý riêng endpoint player/next, không thay đổi URL hay headers của Response.
  try {
    const nativeResponseJson = Response.prototype.json;
    Response.prototype.json = function jsonWithAdCleanup(...args) {
      const responseUrl = this.url;
      return nativeResponseJson.apply(this, args).then((data) => {
        if (enabled && isPlayerEndpoint(responseUrl)) {
          try { cleanPlayer(data); } catch (_) { /* Không làm hỏng video nếu payload đổi cấu trúc. */ }
        }
        return data;
      });
    };
  } catch (_) {
    // Một số môi trường có thể không cho ghi đè Response.prototype.json.
  }

  // Bắt trường hợp YouTube gán trực tiếp ytInitialPlayerResponse từ HTML.
  try {
    const propertyName = "ytInitialPlayerResponse";
    const previous = Object.getOwnPropertyDescriptor(window, propertyName);
    if (!previous || previous.configurable) {
      let storedValue = previous?.get ? previous.get.call(window) : window[propertyName];
      if (enabled) cleanPlayer(storedValue);

      Object.defineProperty(window, propertyName, {
        configurable: true,
        enumerable: previous?.enumerable ?? true,
        get() {
          return previous?.get ? previous.get.call(this) : storedValue;
        },
        set(nextValue) {
          const value = enabled ? cleanPlayer(nextValue) : nextValue;
          storedValue = value;
          if (previous?.set) previous.set.call(this, value);
        }
      });
    }
  } catch (_) {
    // Không chặn việc khởi tạo player nếu YouTube thay đổi thuộc tính toàn cục.
  }
})();
