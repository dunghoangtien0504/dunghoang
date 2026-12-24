import { emailLayout } from './layout'
import { PRODUCTS, formatVND } from '../products'
import { SOFTWARE } from '../software'

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))

export function getSoftwareWelcome(name: string, id: string, accessUrl?: string): { subject: string; html: string } {
  const p = PRODUCTS[id]
  const s = SOFTWARE[id]
  const link = accessUrl || `https://dunghoang.com/portal/${id}`
  const html = emailLayout(`
<div class="day-badge">Đã nhận thanh toán ${formatVND(p.price)}</div>
<h1 class="subject-line">${p.name}: tệp cài và hướng dẫn đã sẵn sàng.</h1>

<p>Chào ${esc(name)},</p>

<p>Mình nhận được thanh toán rồi, cảm ơn bạn. Tệp cài nằm trong khu học viên, dung lượng ${s.size}.</p>

<div class="cta-block">
  <a href="${link}" class="cta-btn">Vào tải phần mềm →</a>
</div>

<p>Lần đầu bấm nút trên, bạn đặt mật khẩu một lần. Những lần sau đăng nhập bằng email này.</p>

<hr class="divider" />

<p><strong>Trước khi cài</strong></p>
<p>Bạn cần một máy có Docker, còn trống khoảng ${s.ram}. Làm theo tệp <strong>CAI-DAT.md</strong> trong gói. Lần đầu máy tải và dựng phần mềm mất chừng 5 đến 15 phút.</p>
<p>Cài xong, chép tệp <strong>.env</strong> ra nơi khác để giữ. Tệp này chứa khoá riêng của bạn.</p>

<hr class="divider" />

<p>Kẹt bước nào thì chụp màn hình nhắn mình:<br/>
  Telegram: <a href="https://t.me/KentHoang">@KentHoang</a><br/>
  Zalo: <a href="https://zalo.me/0938725413">0938725413</a>
</p>

<p>Dũng Hoàng</p>
`).replace('Email này gửi tự động vì bạn đã đăng ký Thử Thách 7 Ngày AI Viết Bài.', 'Email này gửi tự động vì bạn vừa mua phần mềm trên DungHoang.com.')
   .replace(/<br\/>\s*<a href="#">Huỷ nhận email<\/a>/, '')
  return { subject: `${name} ơi, tệp cài ${p.name} của bạn đây`, html }
}
