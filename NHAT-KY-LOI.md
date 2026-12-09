# Nhật ký lỗi

Mục mới ở trên cùng. Repo công khai: không ghi thông tin khách hay giá trị bí mật.

## 2026-12-09 — Đổi giao diện: font mới không lên, màu gắn cứng khắp nơi
- **Hiện tượng:** (1) sau khi thêm `font-serif` (Playfair) vào `tailwind.config.ts`, chữ nghiêng vẫn hiện font serif mặc định; (2) chỉ sửa token trong config thì gần như không đổi gì trên trang.
- **Nguyên nhân gốc:** (1) `next dev` đang chạy không nạp lại thay đổi `fontFamily` trong config; (2) 53 file trong `app/` và `components/` gắn cứng mã màu dạng `bg-[#0D2B1A]` (khoảng 2.100 chỗ), không đi qua token.
- **Đã sửa:** khởi động lại dev server, xóa `.next/cache`; đổi màu bằng script ánh xạ màu cũ sang màu mới trên toàn bộ `app/`, `components/` và config (kể cả `rgba(...)`).
- **Luật:** sửa `tailwind.config.ts` xong thì khởi động lại dev server rồi mới kiểm tra. Muốn đổi bảng màu thì đổi bằng bảng ánh xạ trên toàn mã nguồn, không chỉ sửa token. Code mới nên dùng token (`brand-*`) thay vì gắn cứng mã màu.
- **Kiểm tra lại:** đọc `getComputedStyle` của tiêu đề trên trang thật (font + màu); `grep -rE '#0D2B1A|#C0390E' app components` không còn kết quả.

## 2026-11-26 — Lệnh gửi thư và lệnh rà soát bị chặn quyền
- **Hiện tượng:** lệnh gửi thư bù bị chế độ tự động chặn; một lệnh rà soát bị bộ lọc riêng tư chặn.
- **Nguyên nhân gốc:** Claude hiểu câu duyệt ngắn, chưa rõ ý là đồng ý gửi thư; lệnh rà soát đọc địa chỉ email tài khoản chung với lệnh gọi mạng.
- **Đã sửa:** không gửi thư, báo lại người dùng; tách lệnh rà soát và bỏ phần đọc email.
- **Luật:** gửi thư ra ngoài cần câu đồng ý nêu rõ việc gửi; không đọc email tài khoản trong lệnh có gọi mạng.
- **Kiểm tra lại:** hỏi trạng thái thư bù trước khi coi là xong.

## 2026-11-26 — Claude gửi thư cho học viên kèm địa chỉ trả lời thuộc hệ thống khác
- **Hiện tượng:** thư gửi tay cho học viên có reply-to là một địa chỉ cá nhân không thuộc hệ thống này.
- **Nguyên nhân gốc:** Claude chép địa chỉ gắn cứng trong `lib/resend.ts`, không cho người dùng xem người gửi, reply-to và nội dung trước khi gửi. Git trên máy cũng dùng địa chỉ đó làm tác giả commit.
- **Đã sửa:** thay reply-to trong `lib/resend.ts` bằng địa chỉ người dùng cung cấp. Thư đã gửi không thu hồi được.
- **Luật:** trước khi gửi thư ra ngoài, đưa người dùng duyệt người nhận, người gửi, reply-to và nội dung.
- **Kiểm tra lại:** tìm địa chỉ cũ trong mã nguồn không còn kết quả; gửi thư thử và xem header Reply-To.

## 2026-11-26 — VS Code "Sync Changes" báo lỗi "Git: From https://github.com/..."
- **Hiện tượng:** bấm Sync khi nhánh main vừa ahead 1 vừa behind 2, hiện hộp lỗi chỉ có dòng "From <url>".
- **Nguyên nhân gốc:** (suy ra từ trạng thái repo, chưa đọc Git Log) hai nhánh đã rẽ, chưa cấu hình `pull.rebase` nên `git pull` dừng; VS Code chỉ hiện dòng đầu của output.
- **Đã sửa:** gỡ file rác khỏi Git (ae5d473), merge origin/main (0148a3e), build bản sạch đạt, đã push; trang mới trả về 200.
- **Luật:** trước khi Sync, kéo commit mới về trước khi commit; đọc commit sắp đẩy vì push main sẽ deploy và repo công khai.
- **Kiểm tra lại:** `git status -sb` không còn "behind".

## 2026-11-26 — Lỗi lệnh của Claude khi kiểm tra
- **Hiện tượng:** (1) lệnh dùng cú pháp riêng của zsh bị bộ kiểm tra an toàn chặn; (2) `gh` không có trên máy; (3) `npx tsc` báo "Permission denied".
- **Nguyên nhân gốc:** giả định sai về shell và công cụ; file trong `node_modules/.bin` thiếu quyền chạy.
- **Đã sửa:** viết lại bằng cú pháp thường; gọi API GitHub bằng `curl`; chạy `node node_modules/typescript/bin/tsc --noEmit -p .`.
- **Luật:** dùng cú pháp chạy được cả bash và zsh; trong dự án này gọi tsc qua `node`.
- **Kiểm tra lại:** lệnh tsc ở trên chạy được (lọc bỏ thư mục `CRM/` vì thiếu thư viện riêng).
