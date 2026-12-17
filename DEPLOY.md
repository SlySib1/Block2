# Hướng dẫn deploy — Phúc & Nhật Portfolio

## 1. Local hosting (Nginx)

- Cấu hình: `server/nginx.conf` (+ `server/mime.types`). Document root: `site/`.
- Địa chỉ: `http://127.0.0.1:8080/` (chỉ loopback).
- Chạy: `npm start` (hoặc `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/run-nginx.ps1`).
- Dừng: `npm stop`.
- Nginx portable: `tools/runtime/nginx-1.28.0/nginx.exe`. Máy mới chưa có thì chạy `npm run setup:server` (cần Internet một lần).

Kiểm tra đã chạy:

| URL | Kết quả |
|---|---|
| `GET /` | 200, `text/html`, `Server: nginx` |
| `GET /css/styles.css` | 200, `text/css` |
| `GET /js/app.js` | 200, `application/javascript` |
| `GET /assets/team.svg` | 200, `image/svg+xml` |
| `GET /api/does-not-exist` | 404, trang `404.html` |

Bằng chứng local:
- `evidence/desktop.png`, `wide.png`, `tablet.png`, `mobile.png`, `404.png` — chụp từ `http://127.0.0.1:8080/` bằng `npm run verify`.
- `evidence/verification.json` — status, MIME, header `Server: nginx`, kích thước layout.
- `evidence/local-response-headers.txt` — header HTTP thực từ Nginx.
- `logs/block2-access.log` — log request.

## 2. Public hosting (GitHub Pages)

- Repo: https://github.com/SlySib1/Block2
- URL công khai: https://slysib1.github.io/Block2/
- Workflow: `.github/workflows/pages.yml` — chỉ deploy thư mục `site/`, tự thêm tiền tố `/Block2/` vào đường dẫn trong `404.html` (bản gốc dùng đường dẫn gốc `/` cho Nginx).
- Bật Pages: Settings → Pages → Source = GitHub Actions. Mỗi lần push lên `main`, workflow chạy và deploy.

Kiểm tra bản live:

| URL | Kết quả |
|---|---|
| `https://slysib1.github.io/Block2/` | 200, `text/html` |
| `.../css/styles.css` | 200, `text/css` |
| `.../js/app.js` | 200, `application/javascript` |
| `.../assets/team.svg` | 200, `image/svg+xml` |
| `.../missing-page` | 404, trang 404 tùy chỉnh |

Bằng chứng public: `evidence/public-live.png` (ảnh trang chủ từ URL công khai), workflow run thành công tại https://github.com/SlySib1/Block2/actions.
