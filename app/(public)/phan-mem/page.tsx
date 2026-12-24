'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ArrowRight, Check, Plus } from 'lucide-react'
import CheckoutModal from '@/components/checkout/CheckoutModal'
import { Reveal } from '@/components/motion/Reveal'
import { PRODUCTS, formatVND } from '@/lib/products'
import { SOFTWARE } from '@/lib/software'

const LE = ['crm-cong-ty', 'erp-cong-ty', 'mini-app-cong-ty'] as const
const COMBO = 'combo-phan-mem'
const tongLe = LE.reduce((t, id) => t + PRODUCTS[id].price, 0)
const giaCombo = PRODUCTS[COMBO].price

const CHI_TIET = [
  {
    id: 'crm-cong-ty', neo: 'crm', ten: 'CRM', cau: 'Nhắn tin với khách ở một chỗ',
    mo: 'Cho đội bán hàng đang trả lời khách trên nhiều nick Zalo và nhiều Fanpage.',
    co: [
      'Nhiều nick Zalo và hộp thư Pancake trong cùng một màn',
      'Hồ sơ khách kèm đơn đã mua trên Pancake POS',
      'Kịch bản nhắn chăm khách theo ngày, có nút dừng khẩn cấp',
      'Chấm chất lượng trả lời của từng nhân viên',
      'Chia khách mới cho sale, lịch hẹn, báo cáo',
    ],
    anh: [{ src: '/phan-mem/crm.jpg', alt: 'Danh sách khách hàng trong CRM, dữ liệu mẫu', w: 1280, h: 800 }],
  },
  {
    id: 'erp-cong-ty', neo: 'erp', ten: 'ERP', cau: 'Quản việc trong công ty',
    mo: 'Cho chủ cần biết hôm nay ai làm gì, kho còn bao nhiêu, tháng này lãi hay lỗ.',
    co: [
      'Giao việc theo ca, theo tuần, theo dự án',
      'Chấm công bằng vị trí, xếp ca, đơn nghỉ, bảng công',
      'Nhập xuất kho, kiểm kê, tự trừ tồn theo đơn Pancake',
      'Lãi lỗ, dòng tiền, đối soát, chứng từ',
      'Báo cáo doanh thu theo ngày, kênh, sản phẩm, nhân viên',
    ],
    anh: [
      { src: '/phan-mem/erp.jpg', alt: 'Màn Hôm nay của ERP: doanh thu, chấm công, việc cần duyệt, dữ liệu mẫu', w: 1280, h: 800 },
      { src: '/phan-mem/erp-bao-cao.jpg', alt: 'Báo cáo kinh doanh trong ERP, dữ liệu mẫu', w: 1280, h: 800 },
    ],
  },
  {
    id: 'mini-app-cong-ty', neo: 'mini-app', ten: 'Mini App & Trang web', cau: 'Để khách tự đặt hàng',
    mo: 'Cho shop muốn có trang bán riêng, khách quay lại tích điểm và dùng voucher.',
    co: [
      'Trang web bán hàng và Mini App dùng chung sản phẩm, giá, đơn',
      'Khách đặt hàng, theo dõi đơn, tích điểm, đổi voucher',
      'Sửa chữ, ảnh, chính sách rồi bật khi sẵn sàng, quay về bản cũ được',
      'Bài viết, sự kiện, thông báo cho khách',
      'Kèm phần quản trị rút gọn: đơn, khách, sản phẩm, nhân viên',
    ],
    anh: [
      { src: '/phan-mem/mini-app.jpg', alt: 'Mini App trên điện thoại, dữ liệu mẫu', w: 686, h: 1186 },
      { src: '/phan-mem/trang-web.jpg', alt: 'Trang web bán hàng trên điện thoại, dữ liệu mẫu', w: 686, h: 1186 },
    ],
  },
]

const HOI = [
  { q: 'Mình không biết code thì cài được không?', a: 'Bạn cần biết mở cửa sổ dòng lệnh và chép dán hai lệnh. Mỗi gói có hướng dẫn từng bước cho Mac, Windows và máy chủ Linux. Nếu chưa từng làm, nên nhờ một người rành máy tính ngồi cùng khoảng một giờ.' },
  { q: 'Cần máy như thế nào?', a: `Một máy tính hoặc máy chủ chạy được Docker. CRM cần khoảng ${SOFTWARE['crm-cong-ty'].ram}. ERP và Mini App mỗi gói khoảng ${SOFTWARE['erp-cong-ty'].ram}. Trọn bộ khoảng ${SOFTWARE[COMBO].ram}. Muốn nhân viên và khách vào từ ngoài thì cần thêm máy chủ luôn bật và một tên miền.` },
  { q: 'Có phải trả thêm tiền hằng tháng không?', a: 'Không. Bạn chỉ tự trả tiền máy chủ, tên miền nếu có, và các dịch vụ bạn chọn nối vào như Pancake hay AI.' },
  { q: 'Không dùng Pancake thì sao?', a: 'Vẫn chạy được phần Zalo, giao việc, chấm công, Mini App và trang web. Các báo cáo đơn hàng và phần tự trừ kho lấy dữ liệu từ Pancake POS nên sẽ thiếu.' },
  { q: 'Nối Zalo cá nhân có an toàn không?', a: 'CRM nối Zalo cá nhân bằng cách không chính thức. Zalo có thể khoá nick gửi quá nhiều tin. Bạn nên dùng nick phụ và gửi vừa phải.' },
  { q: 'Mini App chạy trong Zalo được chưa?', a: 'Bản chạy trên trình duyệt đã dùng được. Bản chạy trong Zalo có sẵn mã, nhưng cần bạn đăng ký Zalo Mini App và mình chưa thử trên Zalo thật.' },
  { q: 'Mua lẻ rồi muốn mua thêm?', a: 'Được. ERP và Mini App chạy chung một chỗ, mua thêm thì đổi một dòng cài đặt và giữ nguyên dữ liệu cũ. CRM cài riêng rồi nối vào bằng một mã.' },
  { q: 'Không hợp thì có hoàn tiền không?', a: 'Có. 14 ngày hoàn 100% như các sản phẩm khác của mình.' },
]

function Nut({ onClick, children, chinh = false }: { onClick: () => void; children: React.ReactNode; chinh?: boolean }) {
  return (
    <button type="button" onClick={onClick}
      className={`h-12 px-6 rounded-xl font-bold text-white inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-[background-color,transform] ${chinh ? 'bg-[#DC143C] hover:bg-[#B30E2F]' : 'bg-[#002D31] hover:bg-[#1A4335]'}`}>
      {children}
    </button>
  )
}

export default function PhanMemPage() {
  const [mua, setMua] = useState<string | null>(null)

  return (
    <div className="min-h-dvh bg-[#FBFAF7] font-sans text-[#002D31]">

      <section className="bg-[#F7F5F1] border-b border-[#E2DFDA] px-4 pt-12 pb-14 overflow-hidden">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_1.1fr] gap-10 items-center">
          <div className="space-y-5">
            <h1 className="text-3xl sm:text-5xl font-black leading-[1.12] text-balance">Phần mềm quản lý công ty, mua một lần</h1>
            <p className="text-[#4A605A] text-base sm:text-lg leading-relaxed max-w-lg">
              CRM để nhắn tin với khách, ERP để quản việc trong công ty, Mini App và trang web để khách tự đặt hàng. Cài trên máy của bạn, dữ liệu bạn giữ.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Nut chinh onClick={() => setMua(COMBO)}>Mua trọn bộ {formatVND(giaCombo)}</Nut>
              <a href="#crm" className="h-12 sm:px-4 inline-flex items-center gap-1.5 font-semibold text-[#1A4335] hover:underline">Xem từng cái <ArrowRight className="w-4 h-4" /></a>
            </div>
            <p className="text-sm text-[#4A605A]">Mua lẻ từ {formatVND(PRODUCTS['mini-app-cong-ty'].price)}. Mình không thu phí hằng tháng.</p>
          </div>
          <Image src="/phan-mem/erp.jpg" alt="Màn Hôm nay của ERP, dữ liệu mẫu" width={1280} height={800} priority sizes="(min-width:1024px) 540px, 100vw"
            className="w-full h-auto rounded-xl border border-[#E2DFDA] shadow-xl shadow-[#002D31]/10" />
        </div>
      </section>

      {CHI_TIET.map((m, i) => (
        <section key={m.id} id={m.neo} className="px-4 py-14 border-b border-[#E2DFDA] scroll-mt-14">
          <Reveal className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className={`space-y-4 ${i % 2 ? 'lg:order-2' : ''}`}>
              <h2 className="text-2xl sm:text-3xl font-black leading-tight text-balance">{m.ten}: {m.cau.charAt(0).toLowerCase() + m.cau.slice(1)}</h2>
              <p className="text-[#4A605A] leading-relaxed">{m.mo}</p>
              <ul className="space-y-2">
                {m.co.map(c => (
                  <li key={c} className="flex gap-2.5 text-[15px] leading-relaxed"><Check className="w-4 h-4 mt-1 flex-shrink-0 text-[#1A4335]" />{c}</li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <p className="text-2xl font-black">{formatVND(PRODUCTS[m.id].price)}</p>
                <Nut onClick={() => setMua(m.id)}>Mua {m.ten}</Nut>
              </div>
            </div>
            <div className={m.anh[0].h > m.anh[0].w ? 'grid grid-cols-2 gap-3 sm:gap-4 max-w-md mx-auto w-full' : 'space-y-4'}>
              {m.anh.map(a => (
                <Image key={a.src} src={a.src} alt={a.alt} width={a.w} height={a.h} sizes="(min-width:1024px) 480px, 100vw"
                  className="w-full h-auto rounded-xl border border-[#E2DFDA] shadow-lg shadow-[#002D31]/5" />
              ))}
            </div>
          </Reveal>
        </section>
      ))}

      <section id="tron-bo" className="bg-[#002D31] text-[#FBFAF7] px-4 py-14 scroll-mt-14">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="space-y-3">
            <h2 className="text-2xl sm:text-3xl font-black text-balance">Trọn bộ ba phần mềm</h2>
            <p className="text-[#B9C9C6] leading-relaxed">Đơn chốt bên ERP tự về hồ sơ khách bên CRM. Đơn khách đặt trên Mini App và trang web nằm chung một danh sách trong ERP.</p>
          </div>
          <dl className="divide-y divide-white/10 border-y border-white/10">
            {LE.map(id => (
              <div key={id} className="flex justify-between gap-4 py-3"><dt>{PRODUCTS[id].name}</dt><dd className="tabular-nums whitespace-nowrap">{formatVND(PRODUCTS[id].price)}</dd></div>
            ))}
            <div className="flex justify-between gap-4 py-3 text-[#B9C9C6]"><dt>Mua lẻ cả ba</dt><dd className="tabular-nums whitespace-nowrap">{formatVND(tongLe)}</dd></div>
            <div className="flex justify-between gap-4 py-4 text-xl font-black"><dt>Trọn bộ</dt><dd className="tabular-nums whitespace-nowrap">{formatVND(giaCombo)}</dd></div>
          </dl>
          <div className="flex flex-wrap items-center gap-4">
            <Nut chinh onClick={() => setMua(COMBO)}>Mua trọn bộ</Nut>
            <p className="text-sm text-[#B9C9C6]">Rẻ hơn mua lẻ {formatVND(tongLe - giaCombo)}.</p>
          </div>
        </div>
      </section>

      <section className="px-4 py-14">
        <div className="max-w-3xl mx-auto space-y-5">
          <h2 className="text-2xl font-black">Mua xong bạn nhận gì</h2>
          <ol className="list-decimal pl-5 space-y-2 text-[#4A605A] leading-relaxed marker:font-bold marker:text-[#002D31]">
            <li>Chuyển khoản theo mã QR. Hệ thống nhận tiền rồi gửi email kèm link vào khu học viên.</li>
            <li>Bấm nút tải tệp cài: toàn bộ mã nguồn và hướng dẫn từng bước. Mất tệp thì vào tải lại.</li>
            <li>Bạn tự cài theo hướng dẫn. Kẹt bước nào thì chụp màn hình nhắn mình qua Zalo hoặc Telegram.</li>
          </ol>
        </div>
      </section>

      <section className="px-4 pb-14">
        <div className="max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl font-black">Hỏi trước khi mua</h2>
          <div className="border-t border-[#E2DFDA]">
            {HOI.map(h => (
              <details key={h.q} className="group border-b border-[#E2DFDA]">
                <summary className="flex items-start justify-between gap-4 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-bold">
                  {h.q}<Plus className="w-5 h-5 flex-shrink-0 text-[#4A605A] transition-transform group-open:rotate-45" />
                </summary>
                <p className="pb-5 text-[#4A605A] leading-relaxed">{h.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="ma-nguon" className="border-t border-[#E2DFDA] px-4 py-10 scroll-mt-14">
        <div className="max-w-3xl mx-auto space-y-3 text-sm text-[#4A605A] leading-relaxed">
          <h2 className="text-lg font-black text-[#002D31]">Giấy phép và mã nguồn</h2>
          <p>
            CRM là phần mềm mã mở theo giấy phép <a className="underline" href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener noreferrer">AGPL-3.0</a>, dựng từ dự án ZaloCRM. Gói bán kèm toàn bộ mã nguồn, giấy phép và dòng bản quyền gốc. Bạn được dùng, sửa, chép lại theo giấy phép đó. Tiền bạn trả là cho bản đã đóng gói và hướng dẫn cài.
          </p>
          <p>Người dùng CRM cần mã nguồn bản {SOFTWARE['crm-cong-ty'].version} thì nhắn <a className="underline" href="https://t.me/KentHoang" target="_blank" rel="noopener noreferrer">@KentHoang</a>, mình gửi không tính phí.</p>
          <p>ERP, Mini App và trang web: bạn dùng cho công ty của mình, không giới hạn nhân viên, được sửa mã. Không bán lại hay đăng công khai mã nguồn.</p>
        </div>
      </section>

      <CheckoutModal productId={mua ?? COMBO} open={mua !== null} onClose={() => setMua(null)} />
    </div>
  )
}
