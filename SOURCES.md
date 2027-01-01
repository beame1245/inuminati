# Tài liệu tham khảo

Mã nguồn của **Chặn QC YouTube** được viết riêng; các dự án bên dưới được đọc để tìm hiểu giới hạn Manifest V3, cách tổ chức ruleset và những hướng tiếp cận phổ biến. Không sao chép nguyên file mã nguồn từ các dự án này.

- [uBlock Origin Lite (uBOL-home)](https://github.com/uBlockOrigin/uBOL-home) — ví dụ content blocker dựa trên Manifest V3 và ruleset khai báo.
- [Emy](https://github.com/anto0102/Emy) — dự án YouTube ad blocker mã nguồn mở, giấy phép MIT; tham khảo mô hình xử lý player response.
- [YT Skip Pro](https://github.com/marsel-hash/yt-skip-pro) — dự án mã nguồn mở, giấy phép MIT; tham khảo cách tách phần MAIN world và isolated content script.
- [youtube_ad_hush](https://github.com/Iktisad/youtube_ad_hush) — ví dụ kết hợp lọc request và xử lý giao diện/player.
- [Chrome Extensions: content scripts](https://developer.chrome.com/docs/extensions/reference/manifest/content-scripts) — tài liệu chính thức về document_start, MAIN và ISOLATED worlds.
- [Chrome Extensions: declarativeNetRequest](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) — tài liệu chính thức về ruleset tĩnh và lọc request.

Các bộ lọc quảng cáo chỉ là tập quy tắc ban đầu. YouTube có thể thay đổi cách phân phối quảng cáo hoặc cấu trúc phản hồi; người dùng cần cập nhật extension khi có thay đổi tương thích.
