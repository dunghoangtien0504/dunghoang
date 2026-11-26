# Nhật ký lỗi

Mục mới ở trên cùng. Repo công khai: không ghi thông tin khách hay giá trị bí mật.

## 2026-11-26 — VS Code "Sync Changes" báo lỗi "Git: From https://github.com/..."
- **Hiện tượng:** bấm Sync khi nhánh main vừa ahead 1 vừa behind 2, hiện hộp lỗi chỉ có dòng "From <url>".
- **Nguyên nhân gốc:** (suy ra từ trạng thái repo, chưa đọc Git Log) hai nhánh đã rẽ, chưa cấu hình `pull.rebase` nên `git pull` dừng; VS Code chỉ hiện dòng đầu của output.
- **Đã sửa:** chưa. Đề xuất `git pull --no-rebase` (merge thử không xung đột) rồi mới push.
- **Luật:** trước khi Sync, kéo commit mới về trước khi commit; đọc commit sắp đẩy vì push main sẽ deploy và repo công khai.
- **Kiểm tra lại:** `git status -sb` không còn "behind".

## 2026-11-26 — Lỗi lệnh của Claude khi kiểm tra
- **Hiện tượng:** (1) lệnh dùng cú pháp riêng của zsh bị bộ kiểm tra an toàn chặn; (2) `gh` không có trên máy; (3) `npx tsc` báo "Permission denied".
- **Nguyên nhân gốc:** giả định sai về shell và công cụ; file trong `node_modules/.bin` thiếu quyền chạy.
- **Đã sửa:** viết lại bằng cú pháp thường; gọi API GitHub bằng `curl`; chạy `node node_modules/typescript/bin/tsc --noEmit -p .`.
- **Luật:** dùng cú pháp chạy được cả bash và zsh; trong dự án này gọi tsc qua `node`.
- **Kiểm tra lại:** lệnh tsc ở trên chạy được (lọc bỏ thư mục `CRM/` vì thiếu thư viện riêng).
