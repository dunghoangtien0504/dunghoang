# Nhật ký lỗi

Mục mới ở trên cùng. Repo công khai: không ghi thông tin khách hay giá trị bí mật.

## 2026-12-24 — Web không chạy thử được trên Mac: `tsc: Permission denied`
- **Hiện tượng:** `npx tsc`, `next build` báo `Permission denied`; `.claude/launch.json` trỏ tới `C:\Program Files\nodejs`.
- **Nguyên nhân gốc:** `node_modules` chép từ máy Windows sang, thiếu quyền chạy và thiếu bản dựng cho Mac.
- **Đã sửa:** Không đụng `node_modules` có sẵn. Chép mã sang thư mục tạm, `npm ci`, chạy với Supabase giả trên máy.
- **Luật:** Đổi máy thì chạy `npm ci`, không chép `node_modules`. Thử luồng mua thì dùng Supabase giả, không dùng `.env.local` vì nó trỏ vào dữ liệu thật.
- **Cách kiểm tra lại:** `npx tsc --noEmit` chạy được và không báo lỗi.

## 2026-12-10 — Bí mật cron và webhook Sepay lộ trong repo công khai
- **Hiện tượng:** `vercel.json` ghi cứng `?secret=...` trong đường dẫn cron. Giá trị này trùng `CRON_SECRET` thật. `SEPAY_WEBHOOK_SECRET` thật cũng trùng giá trị mặc định ghi cứng trong `scripts/test-sepay.mjs`. Cả hai đều dễ đoán và đã nằm trong lịch sử git.
- **Nguyên nhân gốc:** đặt bí mật theo kiểu `DH_..._2026` rồi chép thẳng vào file cấu hình và script. Route cron nhận bí mật qua query string, nhưng Vercel Cron tự gửi `Authorization: Bearer $CRON_SECRET` nên không cần.
- **Đã sửa:**
  - Thêm `lib/secure-compare.ts` (so sánh thời gian không đổi, nhận Bearer).
  - Hai route cron và webhook Sepay dùng hàm này.
  - Bỏ `?secret=` khỏi `vercel.json`, bỏ cron `send-challenge` vì route không tồn tại.
  - `test-sepay.mjs` không còn giá trị mặc định.
  - Đã sinh bí mật mới (48 ký tự hex) trong `.env.local`.
- **Còn phải làm tay:** đặt `CRON_SECRET` và `SEPAY_WEBHOOK_SECRET` mới trên Vercel, đổi API key trong cấu hình webhook Sepay, rồi deploy lại. Bí mật cũ vẫn nằm trong lịch sử git nên coi như đã lộ.
- **Luật:** không ghi bí mật vào file được commit. Bí mật phải ngẫu nhiên, không đặt theo mẫu tên + năm. Không nhận bí mật qua URL. Script test không được có giá trị mặc định cho bí mật.
- **Kiểm tra lại:** `git grep -n 'DH_CRON_SECRET\|DH_SEPAY'` không còn kết quả. Gọi `/api/cron/send-nurture` không có header phải trả 401. Gọi với `Authorization: Bearer <CRON_SECRET mới>` phải trả 200.

## 2026-12-11 — SSH vào nhầm IP VPS
- **Hiện tượng:** `ssh root@103.97.127.43 -p 2018` báo `Host key verification failed`.
- **Nguyên nhân gốc:** Claude lấy IP trong `.claude/settings.local.json`. Đó là lệnh cũ chạy trên máy Windows, và IP này không phải VPS hiện tại. VPS thật là `103.97.127.144:2018`, đăng nhập bằng khóa `~/.ssh/elysian_vps`, IP này đã có sẵn trong known_hosts.
- **Đã sửa:** dùng `ssh -p 2018 -i ~/.ssh/elysian_vps -o IdentitiesOnly=yes root@103.97.127.144`.
- **Luật:** tìm VPS thì xem `~/.ssh/known_hosts` và các khóa trong `~/.ssh` trước, không lấy IP từ lệnh cũ trong settings. Không tắt StrictHostKeyChecking để "chữa" lỗi host key.
- **Kiểm tra lại:** `ssh ... 'hostname'` trả về `srv-n8f8x`.

## 2026-12-10 — Tên máy trên Tailscale bị mất chữ ("kent-hong")
- **Hiện tượng:** máy Mac hiện trong Tailscale với tên `kent-hong`. Claude báo lại tên này cho người dùng mà không nhận ra là sai.
- **Nguyên nhân gốc:** tên máy macOS là "Kent Hoàng". Khi Tailscale tạo tên máy, nó bỏ luôn chữ "à" thay vì đổi thành "a".
- **Đã sửa:** chạy `Tailscale set --hostname=kent-hoang` (dùng CLI nằm trong Tailscale.app).
- **Luật:** tên máy có dấu tiếng Việt thì sau khi cài Tailscale phải kiểm tra tên máy. Nếu sai thì đặt lại bằng `--hostname` có dấu gạch ngang. Khi đọc kết quả lệnh, kiểm tra cả tên chứ không chỉ IP.
- **Kiểm tra lại:** `/Applications/Tailscale.app/Contents/MacOS/Tailscale status` hiện `kent-hoang`.

## 2026-12-10 — `gh auth login --web` chạy nền bị hết giờ (exit 1)
- **Hiện tượng:** lệnh đăng nhập GitHub CLI chạy nền báo `failed to authenticate via web browser: context deadline exceeded`. Dù vậy, `gh auth status` vẫn cho thấy đã đăng nhập.
- **Nguyên nhân gốc:** mã đăng nhập một lần có hạn khoảng 15 phút, người dùng không nhập kịp với phiên đó. Lượt đăng nhập thành công là một phiên khác.
- **Đã sửa:** không cần sửa. Đã kiểm tra lại bằng `gh auth status` và thấy đã đăng nhập.
- **Luật:** khi chạy `gh auth login --web` cho người dùng, báo rằng mã có hạn khoảng 15 phút. Kết luận đăng nhập được hay không dựa vào `gh auth status`, không dựa vào mã thoát của lệnh login.
- **Kiểm tra lại:** `~/.local/bin/gh auth status` hiện dấu ✓ Logged in.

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
