# Chặn QC YouTube

Tiện ích Chrome Manifest V3 miễn phí, mã nguồn mở, chạy ngay trên máy. Không cần tài khoản, API key, máy chủ riêng hay gói thuê bao.

## Tính năng
- Lọc một số request quảng cáo phổ biến khi chúng được khởi tạo từ YouTube.
- Làm sạch một số trường quảng cáo trong phản hồi player (adPlacements, playerAds, adSlots) khi cấu trúc phản hồi phù hợp.
- Tự bấm nút bỏ qua quảng cáo khi YouTube hiển thị nút đó.
- Ẩn banner, overlay và một số mục quảng cáo được đánh dấu trong feed.
- Công tắc bật/tắt, lưu bằng chrome.storage.local.
- Không thu thập lịch sử xem, không gửi dữ liệu ra ngoài, không nạp mã từ máy chủ bên thứ ba.

## Cài trên Chrome (Windows)
1. Tải ZIP của dự án và giải nén.
2. Mở chrome://extensions.
3. Bật Developer mode / Chế độ dành cho nhà phát triển.
4. Chọn Load unpacked / Tải tiện ích đã giải nén.
5. Chọn thư mục chan-qc-youtube (thư mục có manifest.json).
6. Mở hoặc tải lại tab YouTube.

## Giới hạn
Không có extension tự viết nào có thể cam kết chặn 100% mọi quảng cáo YouTube mãi mãi. YouTube thường xuyên thay đổi player, API và cách phân phối quảng cáo; một số quảng cáo có thể được phân phối cùng luồng video hoặc xuất hiện trước khi bộ lọc nhận diện. Đây là lớp lọc độc lập, không phải dịch vụ bảo đảm tuyệt đối. Nếu YouTube đổi cấu trúc, cần cập nhật bộ lọc.

Nếu video bị lỗi, tắt tiện ích để kiểm tra. Tránh bật nhiều extension cùng sửa player YouTube khi thử nghiệm.

## Quyền
- storage: lưu công tắc bật/tắt.
- declarativeNetRequest: dùng bộ quy tắc mạng tĩnh của Chrome.
- Host access chỉ cho youtube.com và m.youtube.com.

## Kiểm tra
Với Node.js, chạy: node tests/validate.mjs
Bài kiểm tra xác thực JSON, file tham chiếu và cú pháp JavaScript; không thay thế thử nghiệm phát video thật.
