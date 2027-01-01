# Ôn thi EC — CLB Điện tử PTIT

Website ôn thi trắc nghiệm, luyện lập trình C/C++, chia sẻ tài liệu học tập và tính điểm **miễn phí** dành cho sinh viên PTIT.

🌐 **Truy cập trực tiếp:** https://snowkid1911.github.io/EC-PTIT/

> Dự án của sinh viên CLB Điện tử PTIT, không phải trang chính thức của Học viện.

---

## Tính năng chính

- **Ngân hàng trắc nghiệm (2.552 câu):** Tải lười theo từng môn, trộn câu hỏi, đếm ngược thời gian, xem giải thích, lưu câu yêu thích và ôn lại câu sai.
- **Luyện lập trình C/C++ (849 bài):** Tích hợp trình soạn thảo CodeMirror và trình biên dịch C/C++ chạy ngay trên trình duyệt (chỉ tải khi mở bài code).
- **Tài liệu & Tính điểm:** Tổng hợp tài liệu học tập, hồ sơ điểm và công cụ đổi điểm hệ 10 sang hệ 4.
- **Đăng nhập Google & Đồng bộ đa thiết bị:** Đồng bộ lịch sử làm bài, câu yêu thích, câu làm sai và lịch sử chạy code giữa điện thoại và máy tính qua Supabase.
- **Hỗ trợ điện thoại & PWA:** Cài trực tiếp lên màn hình chính điện thoại với biểu tượng EC PTIT, thanh điều hướng dưới cùng, phóng to ảnh đề thi và thông báo khi mất mạng.
- **Trang quản trị Admin:** Phân quyền `super_admin` / `admin` / sinh viên / khách, thống kê, quản lý môn học, câu hỏi (có Import Excel), tài liệu và báo lỗi.

## Công nghệ sử dụng (0đ/tháng)

| Thành phần | Công nghệ |
| :--- | :--- |
| Frontend | HTML, CSS, JavaScript (Vanilla) |
| Trình soạn & biên dịch C/C++ | CodeMirror + Clang WebAssembly |
| Database & Auth | Supabase (PostgreSQL + RLS + Google OAuth) |
| Hosting | GitHub Pages |
| Quản lý mã nguồn | GitHub |

## Cấu trúc thư mục

```text
EC-PTIT/
├── index.html          # Trang chính + PWA + Open Graph meta
├── ec.webmanifest      # Cấu hình cài đặt ứng dụng (PWA)
├── ec-sw.js            # Service Worker cache tài nguyên tĩnh & trang offline
├── assets/
│   ├── fonts/          # Font Be Vietnam Pro (woff2 tách riêng)
│   ├── q9/             # Ảnh đề thi (đã tối ưu WebP)
│   └── ec-*.png        # Icon PWA & logo CLB
├── css/                # Stylesheet (CodeMirror nạp lười khi mở #lab)
└── js/
    ├── bank9/          # Ngân hàng câu hỏi tách theo từng môn & bài tập code
    ├── vendor/         # Supabase JS, CodeMirror, Excel
    ├── auth9.js        # Đăng nhập Google OAuth qua Supabase
    ├── sync.js         # Đồng bộ dữ liệu học tập hai chiều (push/pull)
    ├── perf9.js        # Điều phối tải lười theo môn & CSS/JS
    ├── admin.js        # Trang quản trị & phân quyền
    └── mobile10.js     # Giao diện điện thoại & trình xem ảnh phóng to
```

## Tối ưu hiệu năng (V11)

- Ảnh đề thi `assets/q9/`: nén/chuyển sang **WebP** (`5,18 MB → 2,80 MB`, giảm **45,8%**).
- Logo `assets/image-238.png`: `229,3 KB → 26,0 KB` (**-88,7%**).
- Tách font base64 khỏi `css/fonts.css` (`315,7 KB → 6,1 KB`), tải đúng subset tiếng Việt.
- Tải song song `grade-profile.js` và `app9.js`, hoãn nạp `codemirror.css` cho đến khi mở `#lab`.
- Cache tài nguyên tĩnh bằng Service Worker (`ec-static-v11`), **không** cache dữ liệu tài khoản.
- Tổng dung lượng tải trang chủ ban đầu (chưa nén): **~892 KB**.

## Lưu ý bảo mật

- Repository chỉ chứa **Supabase Publishable Key** (công khai theo thiết kế của Supabase) kết hợp **Row Level Security (RLS)** trên toàn bộ 9 bảng.
- Không lưu `service_role`, `sb_secret_`, mật khẩu database, hay Google Client Secret trong mã nguồn.

## Đóng góp & Báo lỗi

Sinh viên có thể gửi phản hồi trực tiếp trong mục **Báo lỗi** trên website hoặc liên hệ [CLB Điện tử PTIT trên Facebook](https://www.facebook.com/CLBDienTuPTIT).
