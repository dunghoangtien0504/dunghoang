import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle } from 'lucide-react'

export const metadata: Metadata = { title: 'Cảm ơn bạn | DungHoang.com', robots: { index: false } }

export default function CamOnPhanMemPage() {
  return (
    <div className="min-h-dvh bg-[#FBFAF7] px-4 py-14 text-[#002D31]">
      <div className="max-w-xl mx-auto space-y-6">
        <CheckCircle className="w-12 h-12 text-[#1A4335]" />
        <h1 className="text-3xl font-black text-balance">Mình nhận được thanh toán rồi, cảm ơn bạn.</h1>
        <ol className="list-decimal pl-5 space-y-3 text-[#4A605A] leading-relaxed marker:font-bold marker:text-[#002D31]">
          <li>Mở email vừa nhận, bấm nút trong thư. Lần đầu bạn đặt mật khẩu một lần. Không thấy thư thì tìm trong mục Spam.</li>
          <li>Vào khu học viên, bấm <strong className="text-[#002D31]">Tải tệp cài</strong>.</li>
          <li>Làm theo các bước ghi ngay dưới nút tải.</li>
        </ol>
        <Link href="/portal" className="inline-flex h-12 px-6 items-center bg-[#002D31] hover:bg-[#1A4335] text-white font-bold rounded-xl transition-colors">Vào khu học viên</Link>
        <p className="text-sm text-[#4A605A]">Kẹt chỗ nào thì nhắn <a className="underline" href="https://t.me/KentHoang" target="_blank" rel="noopener noreferrer">Telegram @KentHoang</a> hoặc <a className="underline" href="https://zalo.me/0938725413" target="_blank" rel="noopener noreferrer">Zalo 0938725413</a>.</p>
      </div>
    </div>
  )
}
