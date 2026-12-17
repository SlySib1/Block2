# Phúc & Nhật — Hồ sơ kỹ sư phần mềm

**Block 1:** static portfolio responsive, HTML + CSS thuần + JavaScript thuần, không framework.  
**Block 2:** cùng source được phục vụ bằng **Nginx 1.28.0** qua HTTP local. Không dùng dev server của framework.

| Thành viên | MSSV | Vai trò trên hồ sơ |
|---|---|---|
| Nguyễn Hồng Phúc | 22127333 | Kỹ sư Front-end & UI — giao diện, accessibility, product flow |
| Lê Minh Nhật | 22127308 | Kỹ sư Backend & Data — API, dữ liệu, thiết kế hệ thống |

> **Nội dung minh họa:** năm “2022—nay”, dự án CampusFlow/SignalLens, số liệu quy mô và email dùng `@example.com` là hồ sơ học thuật do nhóm tự xây dựng, không phải công việc hay kết quả thương mại đã xác minh. Thay email/sản phẩm thật nếu dùng trang ngoài phạm vi bài tập.

## Chạy nhanh / dừng

Yêu cầu Windows PowerShell 5.1+, Python 3 (mặc định; chỉ để phục vụ lệnh `npm`), Node.js (chỉ cần nếu chạy QA). Nginx đã được tải về `tools/runtime/nginx-1.28.0/` để chạy tại chỗ. Các lệnh chạy từ thư mục `Block2`.

```powershell
# Terminal 1 — khởi động Nginx (tự kiểm tra config + HTTP 200); trả lại dấu nhắc sau khi đã chạy
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-nginx.ps1

# Mở trên trình duyệt
start http://127.0.0.1:8080/

# Dừng đúng instance Block2
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\stop-nginx.ps1
```

Có `package.json` tiện dụng (không bắt buộc cho site):

```powershell
npm start        # run-nginx.ps1
npm stop         # stop-nginx.ps1
npm run verify   # browser QA nếu đã npm install và Nginx đang chạy
npm run demo:404 # mở Chromium riêng để tự chụp Network; xem hướng dẫn bên dưới
```

- **Địa chỉ:** `http://127.0.0.1:8080/` (chỉ lắng nghe loopback; không mở ra LAN). `http://localhost:8080/` cũng cùng server.
- **Nginx:** portable binary trong thư mục project, không cần cài đặt global hay chạy quyền Administrator. Chỉ dùng một master + một worker và các thư mục tạm dưới `.work/nginx-temp/`. Script dừng chỉ gửi quit tới tiến trình Nginx của `Block2`.
- **Máy mới chưa mang theo binary:** chạy `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-nginx.ps1`; script tải bản 1.28.0 từ nginx.org, đối chiếu SHA-256 với `.sha256` chính thức rồi giải nén. Cần Internet một lần. Chạy lệnh này trước khi `run-nginx.ps1`.
- **Nếu cổng 8080 đã bị chương trình khác dùng:** dừng chương trình đó hoặc đổi `listen 127.0.0.1:8080;` trong `server/nginx.conf`; tương ứng đổi URL kiểm thử bằng `$env:BASE_URL='http://127.0.0.1:8081/'` khi chạy QA.
- Khi đổi `server/nginx.conf`, chạy `stop-nginx.ps1` rồi `run-nginx.ps1`. Cả script chạy/dừng đều đã được test trong lần bàn giao.

## Cấu trúc và phần nộp

```text
Block2/
├── site/                         # Document root
│   ├── index.html                # Nội dung/semantic cấu trúc
│   ├── 404.html                  # Trang lỗi tùy chỉnh
│   ├── css/styles.css            # Layout, typography, responsive, focus/motion
│   ├── js/app.js                 # Bộ lọc dự án, cập nhật aria-pressed + status
│   └── assets/team.svg, logo.svg, favicon.svg
├── server/
│   ├── nginx.conf                # Virtual host, root, định tuyến, error_page
│   └── mime.types                # MIME cần cho HTML/CSS/JS/SVG
├── scripts/                      # run/stop/setup Nginx + verify + demo 404
├── evidence/
│   ├── desktop.png, wide.png     # 1440 px
│   ├── tablet.png                # 768 px
│   ├── mobile.png                # 390 px, full page
│   ├── 404.png                   # Trang 404 do Nginx trả về
│   └── verification.json         # Request/status/MIME/geometry từ QA chạy thật
├── tools/runtime/                # Nginx portable; có thể cài lại bằng setup-nginx.ps1
├── README.md                     # Hướng dẫn, luồng request/response, lỗi và agent
├── package.json, package-lock.json, .gitignore
```

## Block 1 — quyết định thiết kế & tương tác

### 1. Người xem và thông điệp

**Người xem:** nhà tuyển dụng sơ cấp/leader kỹ thuật hoặc giảng viên xem nhanh hồ sơ của hai sinh viên chưa có track record dày. Thông điệp: *“Hai kỹ sư đang xây nền tảng vững, phối hợp bổ sung Front-end + Backend, quan tâm sản phẩm dùng được chứ không phải trình diễn kỹ thuật.”*

### 2. Thứ tự section và lý do

1. **Hero (mở đầu)** — trả lời ngay **“Bạn là ai?”**: tên, vai trò, MSSV, năng lực cộng tác và CTA đến sản phẩm.
2. **Về chúng tôi** — trả lời **“Bạn có kỹ năng hoặc mối quan tâm gì?”**: hai hồ sơ, chuyên môn, nguyên tắc làm việc.
3. **Dự án tiêu biểu** — trả lời **“Bạn muốn giới thiệu sản phẩm/trải nghiệm gì?”**: CampusFlow và SignalLens, mô tả phần việc từng người, công nghệ và bộ lọc. Cuối trang là lời mời liên hệ.

### 3. Responsive (plain CSS, không framework)

- **Từ 761 px trở lên:** hero chia hai cột chữ/visual; hai profile và hai card dự án đặt cạnh nhau; nội dung tối đa 1200 px.
- **Từ 761 px trở xuống (kể cả 390 px):** hero, hồ sơ và dự án xếp một cột; điều hướng và thẻ trạng thái xuống hàng phù hợp; typography nhỏ lại. Ảnh hero là vector, visual card co theo cột. **Đã kiểm tra 390 px: không tràn ngang** (`scrollWidth = innerWidth = 390`).
- **768 px:** giữ grid hai cột vì chiều rộng thực của mỗi card còn đủ để đọc. Đây là quyết định responsive có chủ đích, không phải phá layout. **Đã kiểm tra 1440 px:** không tràn ngang.
- Có `prefers-reduced-motion`, `:focus-visible` rõ, và liên kết “Bỏ qua phần điều hướng”.

### 4. Interaction hữu ích — bộ lọc dự án

- Trong section **Dự án**, người xem chọn **Tất cả / Sản phẩm web / Hệ thống / Dữ liệu**. Mỗi nút lọc sản phẩm theo `data-category` và đặt `hidden` cho dự án không khớp. `role="status"` thông báo “Hiển thị … trên 2 dự án”; `aria-pressed` phản ánh trạng thái.
- Lọc **Hệ thống** → CampusFlow; **Dữ liệu** → SignalLens; **Sản phẩm web** → cả hai (vì cả hai đều là sản phẩm web, mỗi dự án có thể có nhiều category); **Tất cả** → khôi phục. Bộ lọc không đổi URL, không cần sửa source để bật một demo khác.
- **Bàn phím:** Tab dừng ở từng nút, **Enter** hoặc **Space** kích hoạt. Vì dùng `<button type="button">` native, hành vi bàn phím không phụ thuộc thủ thuật JS. Chuột/ touch dùng cùng event listener `click`.

### 5. Trách nhiệm HTML / CSS / JavaScript

- `site/index.html`: landmark `header/nav/main/footer`, các `section[aria-labelledby]`, heading theo cấp, danh sách mô tả thông tin nhanh, các nút lọc và card; HTML đã có nội dung đọc được kể cả trước khi JS bổ sung hành vi.
- `site/css/styles.css`: token màu/font, grid/flex, card/visual thuần CSS + SVG vector, breakpoints và focus/motion. Không có JavaScript điều khiển trình bày/vị trí phần tử.
- `site/js/app.js`: chỉ xử lý bộ lọc (`click` → lọc dự án, cập nhật `hidden`, `aria-pressed`, text trạng thái); chạy ở cuối DOM với `defer`, dùng IIFE và `'use strict'`, không thư viện ngoài, không gọi mạng ngoài.

## Block 2 — Nginx, URL → resource, luồng Network

### Cấu hình Nginx chính

```nginx
# server/nginx.conf — các phần cốt lõi
http {
    include mime.types;
    default_type application/octet-stream;
    access_log logs/block2-access.log combined;
    error_log logs/block2-error.log info;
    server {
        listen 127.0.0.1:8080;
        server_name localhost;
        root site;                  # + prefix Block2 → D:\Block2\site
        index index.html;
        error_page 404 /404.html;
        location = /404.html { internal; }
        location / {
            try_files $uri $uri/ =404; # không fallback SPA, không đoán .html
        }
    }
}
```

Prefix của Nginx là thư mục Block2 (script truyền `-p`), vì vậy **`root site`** là đường dẫn thư mục gốc thực tế; file cấu hình nằm trong `server/` nhưng không dùng `nginx.conf` làm document root. Nginx chỉ có thể phục vụ bên trong `site/`, không liệt kê thư mục (không autoindex).

| URL HTTP (host: `127.0.0.1:8080`) | File trả về | MIME / status | Ghi chú |
|---|---|---|---|
| `GET /` | `site/index.html` (qua `index`) | `text/html`, 200 | Tài liệu chính |
| `GET /css/styles.css` | `site/css/styles.css` | `text/css`, 200 | Stylesheet |
| `GET /js/app.js` | `site/js/app.js` | `application/javascript`, 200 | Script app; bộ lọc dự án |
| `GET /assets/team.svg` | `site/assets/team.svg` | `image/svg+xml`, 200 | Ảnh nhóm |
| `GET /assets/favicon.svg` | `site/assets/favicon.svg` | `image/svg+xml`, 200 | Icon được browser yêu cầu |
| `GET /api/does-not-exist` | không có file → `site/404.html` | `text/html`, **404** | Request lỗi có chủ đích, `internal` ngăn expose 404 trực tiếp |
| `GET /assets/missing.png` | không có file → `site/404.html` | `text/html`, **404** | 404 asset nếu muốn minh họa ở tab Console/Network khác |
| `GET /assets/` | không có `index.html` | 403 | Không directory listing |
| `GET /server/nginx.conf` | không có trong root site | 404 | Không lộ config |

### Một cặp request/response đã quan sát

Ví dụ chính — kiểm chứng bằng `curl.exe -D -` và Network của trinh duyệt:

```http
GET /api/does-not-exist HTTP/1.1
Host: 127.0.0.1:8080

HTTP/1.1 404 Not Found
Server: nginx
Content-Type: text/html
Content-Length: 2035
ETag: "6b235bd1-7f3"
```

Nginx nhận request, định tuyến vào `location /`; `try_files` không thấy tệp trong `site/api/` nên dùng `error_page 404` giải quyết nội bộ tới `site/404.html`. Browser nhận **404**, vẫn nhận **HTML** nội dung lỗi có tiêu đề “Trang này chưa tồn tại”, và tải CSS `/css/styles.css` với **304** nếu đã cache từ trang chủ. Console có đúng một thông báo lỗi mạng cho request 404 này — hành vi dự kiến, không phải lỗi của app. Các request trang chủ và asset còn lại không lỗi.

Ví dụ tài nguyên thành công:

```http
GET /assets/team.svg HTTP/1.1
Host: 127.0.0.1:8080

HTTP/1.1 200 OK
Server: nginx
Content-Type: image/svg+xml
Content-Length: 5659
Last-Modified: Thu, 17 Dec 2026 03:48:39 GMT
ETag: "6b235b97-161b"
Accept-Ranges: bytes
```

### Luồng một page load (tái tạo trong DevTools → Network)

1. Mở `http://127.0.0.1:8080/`, bật DevTools **F12 → Network**, tick **Preserve log**, chọn **Disable cache**; nhấn **Ctrl+Shift+R**.
2. Browser gửi `GET /`; Nginx trả **200**, `Content-Type: text/html`, body `index.html`. Response HTML được parse; browser gặp `<link rel="stylesheet" href="css/styles.css">`, `<img src="assets/team.svg">`, `<script src="js/app.js" defer>`, icon → thực hiện các GET tiếp theo. Kiểm chứng trên tab Network: `document`, `stylesheet`, `script`, `image` đều **200**; header **Server: nginx**, có Content-Type và Content-Length.
3. CSS come first chặn render; JS được tải sau (defer, chạy sau khi DOM parsed) và chỉ gắn click cho nút lọc. DOM hiện ra; `defer` không chặn parsing HTML.
4. **Reload sạch** (Ctrl+Shift+R, cache disabled) phải giữ đủ bốn tài nguyên trên và interaction hoạt động; không dùng nguồn from-memory để kiểm tra lần đầu. Nếu kiểm cache thường thấy một số **304** (`styles.css`), không phải lỗi; đây là conditional request với ETag.
5. **Tạo request lỗi chủ động — không sửa source chính:** trong tab **Console**, gõ `fetch('/api/does-not-exist')` rồi Enter, hoặc mở một tab trình duyệt tới `http://127.0.0.1:8080/api/does-not-exist`. Xem Network xuất hiện `GET /api/does-not-exist`, **404**, đoạn đầu response là `<!doctype html>` của trang lỗi. Không có file nào bị đổi/xóa. Có thể lặp lại với `/assets/missing.png` để thấy một 404 khi browser tải “ảnh” thay vì document. Để lọc riêng request lỗi, chọn **Fetch/XHR** (cho `fetch('/api/does-not-exist')`) hoặc **Doc**. Chụp ảnh kèm URL, status, headers.
6. **Tự động tạo ảnh trực quan Network (tùy chọn):** dừng script sau khi chụp xong — không cần cài thêm. Chạy từ Block2:
   ```powershell
   npm install
   npm run demo:404
   ```
   Script mở Chromium ở profile riêng, tải trang chủ sạch, chờ `networkidle`, gửi `fetch('/api/does-not-exist')` qua `page.evaluate`, đồng thời in từng `status + resourceType + URL` ra terminal. **Khi cửa sổ mở, F12 → Network → Preserve log / Disable cache**, Ctrl+Shift+R để thấy page load, rồi chạy một lần nữa nếu muốn chụp request 404 đã sinh (đã sinh trước khi kịp mở DevTools có thể không xuất hiện trong tab mới; để thấy rõ, gõ `await fetch('/api/does-not-exist')` ở Console). Nhấn **Ctrl+C trong terminal** hoặc đóng cửa sổ để kết thúc, rồi chụp màn hình; đây là demo không tự sửa file. Khi chạy tự động bằng terminal, output đã ghi `404 fetch http://127.0.0.1:8080/api/does-not-exist` và `has404Page:true`. **Có thể thay bằng DevTools thủ công nếu muốn ảnh có đầy đủ UI Network.**

> Ảnh UI tại `evidence/desktop.png`, `tablet.png`, `mobile.png`, `404.png` được trình duyệt headless chụp thực tế. Ảnh **Network DevTools** là sản phẩm thao tác trực quan; repo cung cấp `evidence/verification.json`, `logs/block2-access.log` và script demo để nhóm tự chụp mà không sửa site. Không có ảnh Network giả được đưa vào evidence.

### Chạy kiểm thử tự động đã thực hiện

```powershell
npm install                       # chỉ cần một lần cho QA; site không dùng dependency này
npm run verify                    # Nginx phải đang chạy; tự sinh lại PNG + evidence/verification.json
```

`scripts/verify.mjs` kiểm tra bằng Chromium thật: HTTP status/MIME/`Server: nginx` cho document, CSS, JS, SVG; 404 document + 404 asset; 403 cho thư mục; 404 khi truy cập config; Tab/Enter/Space vào bộ lọc và text “Hiển thị …”; rerender đầy đủ sau reload; layout 390/768/1440 px không tràn ngang, thể hiện đúng breakpoint; ảnh 404. Dùng `$env:BROWSER_PATH='...\\msedge.exe'` để chỉ đường dẫn browser nếu không có Chrome mặc định. Các bước QA được **chạy thành công** cho phiên bản cuối (`verification.json`), không chỉ mô tả.

## Một lỗi thực tế đã phát hiện và sửa

| Giai đoạn | Lỗi | Bằng chứng | Cách sửa |
|---|---|---|---|
| Block 1 — trình bày | Tiêu đề ở màn rộng bị ngắt dòng xấu (“Làm / thật”); một số tag công nghệ có giá trị nền cú pháp viết tắt không rõ (`#f6ef`). | QA rà CSS cuối; ảnh ban đầu của hero. | Cho `<em>` của h1 là một khối riêng để ngắt nhịp cố ý; chuẩn hóa nền chip `#f0f3ee`; giữ nguyên line-break theo hai cột ở mobile. |
| Block 2 — Nginx | `root ../site;` không phân giải đúng thành `D:\Block2\site` vì Nginx trên Windows ghép relative root với prefix (`D:\Block2/../site`). | Access/error log: trang `/` bị 404, lỗi `CreateFile() `D:\Block2/../site/404.html` failed`. | Sửa cấu hình thành `root site;` (relative theo prefix là Block2). Sau khi dừng/khởi động lại, `GET /` trả **200**, trang 404 không còn báo thiếu file; `nginx -t` thành công. |
| Block 2 — khởi động local | Script ban đầu dùng `start-nginx.ps1` lồng và truyền `-g 'daemon off;'` qua `Start-Process`, Windows PowerShell tách `daemon` và `off;` thành hai token nên báo `invalid option`; thứ tự và quoting không ổn định. | Log terminal: `nginx: invalid option: "off;"`, tiến trình trước bắt request 404 khi root cũ; sau sửa process lắng nghe `127.0.0.1:8080`. | Chuyển sang `start-process nginx.exe -ArgumentList ... -g "daemon off;"` với quoting đúng; nếu đã chạy, trả thông báo. Script run/stop đã được chạy và xác minh HTTP 200. |

Ngoài lỗi ứng dụng, bộ kiểm thử cũng được điều chỉnh cho trường hợp thật: chờ hiệu ứng `.skip-link` chuyển xong mới đo vị trí; expected 403 thay vì 404 cho `/assets/` vì Nginx từ chối directory listing; chấp nhận đúng **một** console 404 sau khi mở trực tiếp trang lỗi. Các điều chỉnh test này không thay đổi source site.

## Cách đã dùng agent

- **Phân vai:** CodeGPT (assistant AI) khảo sát thư mục rỗng, tư vấn hướng nội dung/thiết kế, viết mã nguồn các file và cấu hình, tải Nginx, chạy/lặp QA trong máy, xem ảnh chụp và ghi báo cáo. Nhóm/chủ dự án cung cấp tên, MSSV và xác nhận hướng hồ sơ; trước khi nộp nên rà soát nội dung cá nhân hóa và sẵn sàng giải thích khi demo.
- **Agent đã làm:** tạo HTML/CSS/JS, SVG, Nginx config + scripts; đọc `browser-automation` và chạy Chromium thật để xem giao diện, kiểm thử tương tác; đọc lại ảnh responsive, các file tự sửa; chạy lại QA sau sửa lỗi. Agent phát hiện document root sai và quoting lỗi theo log thực tế, không chỉ viết code rồi tuyên bố xong.
- **Không tự bịa kết quả:** không có ảnh DevTools Network nào được tạo bởi AI; output mạng được quan sát từ request thực và lưu `verification.json`/access log. Trường liên hệ/kinh nghiệm/dự án đã nêu rõ là minh họa. Không thêm framework, không dùng `file://`, không sửa source để gây 404.

## Checklist bàn giao nhanh

- [x] Source Block 1 sạch, semantic, responsive, không tràn ngang 390/768/1440. 
- [x] CSS plain toàn bộ; JS plain có interaction bộ lọc; điều khiển được bằng Tab/Enter/Space.
- [x] Nginx local chạy tại loopback `127.0.0.1:8080`, root `site/`, có lệnh run/stop.
- [x] Document/CSS/JS/SVG phục vụ qua Nginx HTTP 200 + đúng MIME; clean reload hoạt động.
- [x] 404 có chủ đích không sửa source: `/api/does-not-exist` (và `/assets/missing.png`).
- [x] Ảnh viewport narrow/wide + 404; log, response thực, báo cáo tự động trong `evidence/` và `logs/`.
- [ ] Nhóm chủ động chụp thêm ảnh My Network DevTools của mình khi demo; dùng `demo:404` hoặc tự làm các bước F12 ở trên.
- [ ] Nhóm đọc `README.md`, chạy lại `npm start` / `npm stop` và tự giải thích phần chính trước khi trình bày.
