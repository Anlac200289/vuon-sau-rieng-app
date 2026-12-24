# Bàn giao: mặn, thời tiết, âm lịch, ra hoa cho app Vườn Sầu Riêng

Phần này làm ở một cuộc trò chuyện khác, chuyển sang để ghép vào mã nguồn app. Viết cho phiên Claude đang giữ mã nguồn app (bản đang phát hành là 2.5, code 16).

## Chủ vườn đã yêu cầu

1. Đưa thông tin xâm nhập mặn từ nhóm Zalo, trang Facebook phòng chống thiên tai và bản tin PDF lên app.
2. Số liệu tự cập nhật trên mạng, không phải cài lại app.
3. Có âm lịch và đủ 24 tiết khí.
4. Dự tính ngày dương lịch và tiết khí cho các mốc ra hoa.
5. Mỗi sáng tự tìm số mới. Thời tiết theo thời gian thực, hiện bằng hình cho dễ theo dõi.
6. Lấy thời tiết từ AccuWeather.
7. Ghép hết các phần trên vào app Vườn Sầu Riêng.

## Có gì trong thư mục này

| File | Việc |
|---|---|
| `src/nuoc-lich.js` | Hàm `taoNuocLich()`: thẻ gọn, ba trang chi tiết, tải số mới, bắt sự kiện |
| `src/nuoc-lich.css` | Kiểu dáng, dùng biến màu có sẵn của app nên tự theo nền sáng, tối |
| `src/lich-am.js` | Âm lịch, can chi, tiết khí, tính trên máy, không cần mạng |
| `src/ra-hoa.js` | Tính các mốc ra hoa Ri6. Số ngày nằm ở hằng `NGAY` |
| `src/man.js` | Phân mức mặn, ghép số báo đăng, kiểm bản tin cũ |
| `src/troi.js` | Hình thời tiết SVG, đổi mã thời tiết Open-Meteo sang hình |
| `du-lieu/man.json` | Bản tin XMAN-27, phát 24/12/2026: 42 trạm, 7 sông, ranh mặn 1‰ và 4‰ |
| `du-lieu/tin.json` | Tin mặn, kèm phần `so` để ghi số mới do báo đăng |
| `du-lieu/*.webp` | Hai bản đồ trong bản tin |
| `test/kiem-tra.mjs` | `node test/kiem-tra.mjs` (Node 22) |

Không cần thêm thư viện nào. Đã ghép thử vào giao diện bản 2.5 bằng Chromium khổ 360 và 390 px, nền sáng và nền tối: không báo lỗi, không tràn ngang. Chưa chạy trên điện thoại Android thật.

## Cách ghép

Chép `nuoc-lich/` vào thư mục mã nguồn, rồi làm bốn chỗ sau. Tên hàm của app trong ví dụ là tên giả định, thay bằng tên thật.

**1. Khởi tạo một lần** (cạnh chỗ app gắn sự kiện chung):

```js
import { taoNuocLich } from './nuoc-lich/src/nuoc-lich.js';
import './nuoc-lich/src/nuoc-lich.css';

const nl = taoNuocLich({
  mo: (tieuDe, html) => moHop(tieuDe, raw(html)),       // hàm mở <dialog> của app
  veLai: () => { if (dangOMucHomNay && !hopDangMo) veMain(); },
});
nl.nghe(document);   // sự kiện dùng data-nl, không đụng data-act của app
nl.tai();            // tải số mới; gọi lại khi app được mở lại từ nền
```

Các hàm `the...()` và `bayNgay()` trả về chuỗi HTML đã lọc ký tự lạ. Hàm mẫu của app tự lọc thêm lần nữa nên phải bọc bằng kiểu "raw" của app.

**2. Xin thêm mã thời tiết từ Open-Meteo:** thêm `weather_code,is_day` vào `hourly` và `weather_code` vào `daily`. Khi đọc về, mỗi giờ thêm `code`, `day`; mỗi ngày thêm `code`. Bản lưu cũ chưa có mã vẫn chạy, hình khi đó đoán theo mưa.

**3. Mục Hôm nay:**

- Đầu mục: `nl.theTroi(duBao, tenVuon)` thay cho dòng nhiệt độ lớn. Giữ ba ô mưa, khả năng mưa, gió giật và dòng giờ phun thuốc.
- Mục mới "Lịch và ra hoa": `nl.theLich()`.
- Mục "Độ mặn nước sông": đặt `nl.theMan()` lên trên. Giữ nguyên số tự đo, "Tra bản tin", "Các lần đo". Số tự đo tại cống là số để quyết định tưới, số dự báo chỉ để biết trước.
- Mục "Bảy ngày tới": `nl.bayNgay(duBao)` thay cho các thanh mưa.

**4. Phần dữ liệu vườn gửi cho AI:** thêm `nl.choAI()` để AI biết mặn dự báo, tiết khí và mốc ra hoa.

## Đưa số mới tới app mà không phải cài lại

App đọc `https://raw.githubusercontent.com/Anlac200289/vuon-sau-rieng-app/main/du-lieu/`. Khi phát hành bản có phần này, chép `nuoc-lich/du-lieu/` thành `du-lieu/` ở gốc nhánh `main`. Chưa có thư mục đó thì app dùng số đóng gói sẵn và ẩn bản đồ.

- **Thứ Năm hằng tuần, 17h:** Đài phát bản tin mới. Đọc PDF (`VILO_XMAN_YYYYMMDD_1700.pdf`), thay phần tử `banTin[0]` của `man.json` theo đúng mẫu, thay hai bản đồ.
- **Mỗi sáng:** tìm báo đăng số mới, ghi vào `tin.json`. Chỉ ghi `so` khi số thuộc bản tin mới hơn `man.json`, khóa là `"tên sông|tên trạm"`, giá trị là mức cao nhất dự báo.
- **Chưa làm:** việc tự động 5h43 mỗi sáng đang ghi vào trang "Theo dõi độ mặn" trên Claude, chưa ghi vào kho này. Cần chủ vườn đồng ý rồi mới đổi, vì việc đó sẽ đẩy file lên kho công khai mỗi ngày.

Mẫu `man.json`: `km` tính từ cửa sông; `db` là mức cao nhất dự báo (‰); `ngay` là ngày rơi vào mức đó, viết `"24"`, `"24;02"`, `"24-26"`, hoặc `"24/12-02/01"` khi bằng nhau cả kỳ; `do` là mức cao nhất đo được tuần qua, không có thì `null`; `xuThe` là 10 dấu `+`, `-`, `=` ứng với 10 ngày trong `ngay`, không có thì `null`.

## Những điều đã chốt hoặc cần biết

- **Ngưỡng tưới:** dưới 0,3‰ tưới được, từ 0,5‰ không tưới, giống ngưỡng app đang dùng.
- **AccuWeather:** kết nối AccuWeather của Claude chỉ chạy trong Claude, không gọi được từ app Android. Muốn dùng trong app thì phải đăng ký khóa API riêng và không để khóa đó trong kho công khai. Hiện dùng Open-Meteo vì app đã có sẵn, lấy đúng tọa độ vườn.
- **Zalo và Facebook:** không tự đọc được nhóm Zalo. Trang Facebook khi chưa đăng nhập chỉ hiện bài năm 2023. Bản tin PDF trong nhóm vẫn cần chủ vườn gửi.
- **Mốc ra hoa Ri6:** xiết nước 10–15 ngày mùa khô, 30–35 ngày mùa mưa có đậy mủ; mắt cua tới xổ nhụy 55–59 ngày; xổ nhụy tới cắt trái 90–105 ngày. Đây là mức thường gặp, chỉnh theo vườn thật ở `NGAY`.
- **Âm lịch:** đã đối chiếu với thư viện thiên văn `ephem` cho 2025–2045. Mùng 1 khớp hết; tiết khí lệch một ngày ở 04/04/2034 và 21/11/2040.
- **Trạm gần vườn:** chủ vườn chưa nói vườn ở xã nào, nên để tự chọn trạm.

## Còn phải làm

1. Ghép vào mã nguồn, chạy thử trên điện thoại, phát hành bản mới bằng khóa ký của app. Khóa này không có ở cuộc trò chuyện cũ.
2. Hỏi vườn ở xã nào để chọn sẵn trạm.
3. Hỏi có cho việc tự động mỗi sáng ghi vào kho này không.
