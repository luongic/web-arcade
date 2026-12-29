# LUONGiC · Web Arcade

Bộ sưu tập 12 dự án web của Lê Hiền Lương, với hai chế độ dùng chung danh mục dự án. Không cần cài thư viện, chạy máy chủ API hay thực hiện bước biên dịch.

## Chạy và triển khai

Để xem đầy đủ hiệu ứng màu và ánh sáng, hãy chạy một máy chủ tĩnh từ thư mục đã giải nén. Nếu máy có Python 3, dùng lệnh sau.

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Mở [Arcade](http://127.0.0.1:8080/) hoặc [Thành phố](http://127.0.0.1:8080/#explore). Mở trực tiếp `dist/index.html` vẫn chơi được, nhưng một số trình duyệt hạn chế đọc màu trên canvas khi dùng `file://` và chỉ hiển thị ánh sáng đơn giản.

Bản chính thức nằm ở [luongic.github.io/web-arcade](https://luongic.github.io/web-arcade/). Mỗi lần đẩy mã lên nhánh `main`, `.github/workflows/deploy.yml` chạy kiểm tra rồi đăng thư mục `dist`. Nếu đổi tên miền, hãy sửa địa chỉ trong `canonical`, `og:url` và `og:image` ở `dist/index.html`.

Khi đưa lên hosting riêng, sao chép toàn bộ nội dung trong `dist` cùng cấu trúc thư mục con. Thư mục `.openai` là cấu hình của bản Sites, không cần đưa lên máy chủ tĩnh khác.

## Arcade

Chọn biểu tượng bằng chuột, chạm, vuốt hoặc dùng phím trái và phải. Khi đang ở lưới dự án, nhấn Enter để mở website ở thẻ mới, Space để thử nhanh, Home hoặc End để chọn đầu hoặc cuối danh sách. Nhấn Esc để đóng cửa sổ thử.

Ban đầu chưa có dự án nào được chọn. Nhấn Esc hoặc bấm ra ngoài để bỏ chọn.

## Nhạc nền

Bấm nút loa để bật hoặc tắt nhạc cùng hiệu ứng âm thanh. Trình duyệt chỉ cho phát tiếng sau một thao tác, nên ở lần ghé sau, nhạc bắt đầu khi khách bấm hoặc nhấn phím lần đầu. Nhạc tự dừng khi chuyển sang thẻ khác.

## Thành phố

Chọn Thành phố ở đầu trang. Lương xuất hiện ở cửa dự án đang chọn. Khi di chuyển, hãy đi theo vỉa hè, đường phố hoặc lối đi trong công viên. Không đi xuyên qua tòa nhà và hồ nước.

| Thao tác | Điều khiển |
| --- | --- |
| Đi bộ | WASD, phím mũi tên hoặc cụm nút cảm ứng |
| Đi theo chuột hoặc ngón tay | Nhấn giữ trên thành phố, thả ra để dừng |
| Tự đi tới đích | Bấm vào mặt đường, tòa nhà, biển tên hoặc chọn từ bản đồ |
| Dừng chuyến đi tự động | Esc hoặc tự điều khiển |
| Xem giờ và đổi ánh sáng | Bấm đồng hồ ở đầu màn hình, chọn một buổi hoặc Giờ thực |
| Bản đồ và danh sách nơi đã ghé | M hoặc nút bản đồ |
| Mở website khi tới cửa | Enter, E hoặc Mở website |
| Trải nghiệm bản minh họa | Space hoặc Thử nhanh |
| Câu cá ở bờ sông | Giữ rồi thả Space, Enter, E, nút Quăng câu hoặc mặt nước |
| Trở lại màn hình chọn dự án | Arcade hoặc Esc khi đang đứng yên |

Chuyển sang Arcade để xem mô tả dự án ở cửa vừa ghé. Nếu quay lại Thành phố mà chưa đổi dự án, nhân vật trở lại vị trí trước đó. Chọn dự án khác trong Arcade rồi vào Thành phố để bắt đầu ngay trước cửa tương ứng.

Liên kết có thể trỏ tới một dự án cụ thể, chẳng hạn `#hankey` trong Arcade và `#explore/hankey` trong Thành phố. Liên kết `#explore` đưa khách đến dãy phố đầu tiên.

## Câu cá

Bờ sông nằm ở cuối thành phố, phía nam con phố dưới cùng. Mở bản đồ và chọn **Bờ sông · Câu cá** để tự đi tới.

1. Giữ để nạp lực, thả ra để quăng. Quăng càng xa càng dễ gặp cá to và cá hiếm.
2. Khi dấu chấm than hiện lên, giật cần trong vòng một giây.
3. Giữ để nâng ô xanh, thả để hạ. Giữ cá trong ô cho đến khi cột bên phải đầy.

Mỗi người bắt đầu với 5 lượt câu, mỗi lần quăng dùng một lượt. Mỗi lần mở website từ cửa một tòa nhà (Enter, E hoặc **Mở website**) được thêm một lượt. Hết lượt, nút câu mở bản đồ để chọn tòa nhà. Số lượt được lưu trên thiết bị.

Cá thỉnh thoảng lao lên hoặc xuống bất ngờ; chỉnh `DASH` trong `fishing.js` để đổi độ khó. Có mười loài với cách bơi khác nhau. Cá trê và tôm càng xanh chỉ cắn câu ban đêm, cá tai tượng chỉ cắn câu ban ngày; ánh sáng xem thử ở đồng hồ cũng được tính. Không để cá ra khỏi ô lần nào sẽ được thêm một sao. Cứ ba con cá, cần câu lên một cấp và ô xanh dài hơn. Sổ câu cá được lưu trên thiết bị.

## Nhịp sống thành phố

Mặc định, đồng hồ lấy thời gian trên thiết bị và quy đổi về giờ Sài Gòn (UTC+7). Cảnh trời chuyển màu theo các khung giờ cố định mỗi ngày. Đèn bắt đầu sáng dần khoảng 17 giờ 25, sáng hẳn lúc 18 giờ 21, rồi mờ dần từ 5 giờ 24 đến khoảng 6 giờ 07 sáng. Đây là lịch chiếu sáng mỹ thuật, không tính giờ mặt trời mọc hay lặn theo mùa.

Chọn **Bình minh**, **Ban ngày**, **Hoàng hôn** hoặc **Ban đêm** để khám phá thành phố với ánh sáng của buổi đã chọn. Đồng hồ chuyển sang màu xanh khi xem thử. Chọn **Giờ thực**, quay về Arcade hoặc tải lại trang để kết thúc xem thử.

Thành phố có bốn đại lộ cắt bốn con phố, chia thành bốn hàng, mỗi hàng năm lô: 12 tòa nhà dự án và tám công trình (sân cầu lông, sân bóng đá, hồ bơi, tháp Avengers, đu quay, chợ đêm, sân khấu và công viên hồ sen). 10 xe chạy hai chiều, rẽ ở giao lộ, giữ khoảng cách và nhường 10 người đi bộ qua đường. Số lượng nằm ở `CARS` và `WALKERS` trong `city-life.js`. Người chơi luôn có thể di chuyển qua phố. Khi bật tuỳ chọn giảm chuyển động của hệ điều hành, người và xe trong cảnh nền đứng yên, đồng hồ vẫn hoạt động. Thành phố tạm dừng khi mở bản đồ, mở bản thử dự án hoặc chuyển thẻ trình duyệt.

## Mã nguồn

- `dist/arcade.js` chứa danh mục dự án, URL, giao diện tiếng Việt và tiếng Anh, hiệu ứng âm thanh và thao tác trên màn hình Arcade.
- `dist/music.js` soạn và phát nhạc nền lo-fi bằng Web Audio, không dùng tệp âm thanh. `BPM` là nhịp, `LEVEL` là âm lượng.
- `dist/demos.js` chứa mười hai bản minh họa độc lập. Câu đố tìm đường lấy cảm hứng từ tên Way to Office. Mục so sánh dùng số liệu minh họa năm 2023 hiển thị trên CiCo.
- `dist/hankey.js` chuyển đổi Hangul và phím QWERTY theo bố cục hai bộ.
- Nút hình con mắt cạnh nút ngôn ngữ ẩn toàn bộ giao diện để chỉ xem cảnh. Bấm vào màn hình hoặc nhấn Esc để hiện lại. Trạng thái này không được lưu.
- Nền Arcade chạy trọn một ngày từ hoàng hôn, đêm, bình minh đến trưa trong 100 giây rồi lặp lại. Bảng `DAY` trong `dist/skyline.js` đặt nhịp: số giây và giờ tương ứng.
- `dist/skyline.js` vẽ nền Sài Gòn theo lưới 418 × 235 pixel và phóng to đúng số nguyên lần để luôn nét. Mây, sông, thuyền, máy bay, chim, đèn cửa sổ, cây lá và đuôi mèo đều chuyển động. Bầu trời của Thành phố dùng chung phần này.
- `dist/streets.js` định nghĩa đại lộ, phố, giao lộ, công viên, vùng va chạm, vị trí cửa và thuật toán tìm đường ngắn nhất giữa các góc phố.
- `dist/couple.js` vẽ henley và maihuonggw nắm tay đi dạo trong Thành phố. Bấm vào hai người để mở liên kết `url` trong tệp này; trên màn hình không có gợi ý, để người chơi tự khám phá. Các cảnh diễn (đuổi bắt, chụp hình, đội mũ, xoay vòng, ôm) nằm trong `scenes`. Cách đi và nhịp giữa các cảnh nằm ở `pair` và `perform` trong `city-life.js`.
- `dist/heroes.js` vẽ bốn siêu anh hùng ở tháp Avengers và hoạt ảnh khi bấm vào họ: Hulk dậm nứt đất, Thor gọi sấm chớp, Cap quăng khiên, Iron Man bay lên rồi đáp xuống sân bay của tháp. `LENGTH` là độ dài mỗi hoạt ảnh, tính bằng giây.
- `dist/venues.js` vẽ các công trình không phải dự án và nhân vật trong đó. Mỗi công trình có `name`, `note`, `paint` (phần tĩnh), `live` (phần động) và `glow` (đèn đêm, nếu có).
- `dist/town-art.js` vẽ nền, tòa nhà, cảnh vật, nhân vật và chuyển động theo từng hướng.
- `dist/city-life.js` quản lý tuyến đi bộ, làn xe, quyền vào giao lộ, phản ứng khi gặp người qua đường và cách vẽ NPC. Kích thước xe nằm trong `sprites`, kích thước NPC là `PERSON`.
- `dist/solar-shop.js`, `dist/sessio-shop.js` và `dist/daymark-shop.js` vẽ tòa nhà Solar System, Sessio và DayMark, vì bộ ảnh cửa hàng chỉ có chín tòa.
- `dist/vehicle-art.js` vẽ mặt trước và mặt sau của xe khi chạy dọc đại lộ.
- `dist/city-light.js` định nghĩa lịch ánh sáng, bảng màu, vùng cửa sổ, đèn và bầu trời.
- `dist/fishing.js` chứa luật câu cá, danh sách cá (`fish`), hình pixel và cách vẽ cần câu.
- `dist/explore.js` quản lý đồng hồ, điều khiển, bản đồ, camera và chuyển chế độ.
- `dist/art/` chứa nền Sài Gòn tách lớp (`skyline.webp`), bản tĩnh (`saigon.webp`), ba bộ ảnh đồ họa thành phố dạng WebP và các biểu tượng SVG. Lệnh `node draw.mjs` dựng lại các tệp SVG.
- `font.mjs` chứa hình các chữ và bảng màu của font Arcade. Lệnh `node font.mjs` dựng lại `arcade.woff` (font màu nhiều lớp) và `arcade-face.woff` (chỉ mặt chữ, dùng cho vệt sáng). Font có A–Z, 0–9 và dấu câu cơ bản, chưa có dấu tiếng Việt.
- `dist/title.js` điều khiển hiệu ứng của logo Web Arcade.
- `dist/fonts/` chứa font Arcade, Nunito và giấy phép SIL Open Font License của Nunito.
- `node test.mjs` kiểm tra mười hai dự án, bộ chuyển đổi, các đường đi, vùng va chạm, lưu lượng xe, câu cá, thời gian và ánh sáng trong ngày. Dùng Node.js 18 trở lên.

Để đổi chỗ các công trình, đổi tên trong bảng `plan` ở đầu `streets.js`; đường phố và bản đồ tự cập nhật. `fountain` (công viên đài phun nước) vẫn có sẵn trong `venues.js` để đặt lại vào `plan`. Để thêm loại công trình mới, thêm một mục trong `venues.js` và vùng va chạm `solid` trong `streets.js`.

Nếu thay số lượng hoặc thứ tự dự án, hãy cập nhật đồng bộ lưới Arcade, thứ tự hình trong bộ ảnh cửa hàng, danh sách `shops` và bảng `plan` trong `streets.js` và bài kiểm tra.

Ảnh thành phố được tải khi mở chế độ này. Trình duyệt lưu ngôn ngữ, tùy chọn âm thanh danh sách địa điểm đã ghé và sổ câu cá trên thiết bị. Chế độ khám phá không dùng dữ liệu vị trí địa lý.
