# Vườn Sầu Riêng

App Android chăm sóc vườn sầu riêng. Kho này chỉ chứa bản cài và thông tin cập nhật.

- `update.json`: bản mới nhất. App đọc file này để báo có bản mới.
- `VuonSauRieng-*.apk`: file cài, cần Android 8 trở lên. Giữ lại các bản cũ để máy chưa kịp cập nhật vẫn tải được.
- `du-lieu/`: số mặn dự báo và tin mặn, app tự tải về. Nguồn số: Đài Khí tượng Thủy văn tỉnh Vĩnh Long. Kiểm trước khi đăng bằng `python3 -I du-lieu/kiem-tra.py`.
- `web.json`, `giao-dien/`: phần giao diện mới nhất, có chữ ký. App từ bản 3.0 tự tải và kiểm chữ ký, không phải cài lại APK.
- Danh sách xã, phường và ranh giới lấy từ [thanglequoc/vietnamese-provinces-database](https://github.com/thanglequoc/vietnamese-provinces-database), giấy phép MIT.
