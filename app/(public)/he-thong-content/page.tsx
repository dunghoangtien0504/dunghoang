'use client'

import { useState, useEffect, useRef } from 'react'
import CheckoutModal from '@/components/checkout/CheckoutModal'
import { PRODUCTS } from '@/lib/products'
import {
  Dna, Inbox, Magnet, CalendarDays, Zap, Camera, Copy, LayoutGrid,
  BadgeCheck, Package, BarChart3, ShieldCheck, Check, X, ArrowRight,
  Sparkles, Gift, Clock, FileText
} from 'lucide-react'

const product = PRODUCTS.content_368

const WHAT_INSIDE = [
  {
    icon: Dna,
    title: 'Brand DNA + Story Bank',
    desc: 'Điền 1 lần. AI đọc từ đây trước khi viết bất kỳ bài nào. Không còn cảnh AI viết đúng nội dung nhưng nghe như robot.',
  },
  {
    icon: Inbox,
    title: 'The Dream · Kho Chất Liệu',
    desc: 'Thấy bài hay trên mạng? Paste vào đây. AI tự phân tích, rút công thức hook, đề xuất ý tưởng bài phù hợp giọng bạn.',
  },
  {
    icon: Magnet,
    title: 'Hook Library + 600+ Mẫu Tiêu Đề',
    desc: 'Kho hook được rút từ những bài viral thật. Thêm vào tự động mỗi lần phân tích bài có điểm từ 8.5/10 trở lên.',
  },
  {
    icon: CalendarDays,
    title: 'Content Calendar + Analytics',
    desc: 'Lịch content, trạng thái từng bài, theo dõi hiệu suất. Gõ "báo cáo tuần" là AI tổng hợp số liệu và đề xuất hướng tuần tới.',
  },
  {
    icon: Zap,
    title: 'AI Commands · Gõ 1 Chữ Ra Bài',
    desc: 'Gõ "viết bài", AI hỏi 3 câu ngắn rồi viết xong theo đúng giọng bạn. Bạn duyệt và đăng. Tổng thời gian: 15-20 phút một bài.',
  },
  {
    icon: Camera,
    title: 'Visual Brief 7 Mục Cho Designer',
    desc: 'Mỗi bài có sẵn brief cho designer: loại ảnh, nhân vật, nền, ánh sáng, trang phục, bố cục, cơ chế dừng tay lướt. Không giải thích lại từ đầu.',
  },
  {
    icon: Copy,
    title: 'Quy Trình Nhân Bản: 1 Bài Thành 7+ Biến Thể',
    desc: 'Gõ "nhân bản". AI tạo 7-10 phiên bản khác nhau từ 1 bài gốc: kể chuyện, phản biện, số liệu, danh sách, carousel...',
  },
  {
    icon: LayoutGrid,
    title: 'Ma Trận Content + Phễu 5 Cấp Độ',
    desc: 'Tỷ lệ vàng: 40% viral · 30% chuyên môn · 20% truyền cảm hứng · 10% bán hàng. Không lệch phễu, không đốt tệp.',
  },
]

const WORKFLOW = [
  { n: '1', head: 'Thu thập · 2 phút', body: 'Thấy bài hay thì paste link + ảnh vào The Dream. AI tự phân tích theo lô.' },
  { n: '2', head: 'Phân tích · gõ "phân tích"', body: 'AI đọc bài, rút công thức hook, đánh điểm Viral Score, đề xuất ý tưởng bài mới phù hợp Brand DNA của bạn.' },
  { n: '3', head: 'Sản xuất · gõ "viết bài"', body: 'AI hỏi 3 câu: loại bài, chủ đề, CTA. Sau đó viết xong nguyên bài theo đúng giọng bạn. Bạn đọc lại và duyệt.' },
  { n: '4', head: 'Phân phối · gõ "đẩy vào calendar"', body: 'AI tạo mục trong Calendar, tạo trang bài viết kèm Visual Brief 7 mục, ghi bản ghi Analytics. Giao designer làm visual và đăng.' },
]

const FAQS = [
  { q: 'Bàn giao kiểu gì? Có phải cài gì không?',
    a: 'Bàn giao qua Notion. Bạn nhận link, bấm Duplicate là có workspace riêng. Không cần cài thêm gì ngoài tài khoản Notion miễn phí.' },
  { q: 'Không biết Notion có dùng được không?',
    a: 'Được. Hệ thống được thiết kế để người mới bắt đầu trong 5 phút. Không cần đọc hết trước. Gõ "hướng dẫn" là AI giải thích phần bạn cần.' },
  { q: 'Có cần AI trả phí không?',
    a: 'Không bắt buộc. Hệ thống chạy được với Claude hoặc ChatGPT miễn phí. Nếu có bản trả phí thì nhanh hơn và chất lượng tốt hơn, nhưng không bắt buộc.' },
  { q: 'Khác gì so với mua template content bình thường?',
    a: 'Đây không phải template điền vào. Đây là hệ thống AI đọc giọng bạn rồi viết theo giọng đó. Bài ra nghe như bạn viết, không phải AI generic.' },
  { q: 'Bảo hành thế nào?',
    a: '14 ngày hoàn 100%. Nhận về dùng thử, không thấy giá trị thì nhắn mình, hoàn trong 24 giờ không hỏi lý do.' },
  { q: 'Nếu mua Trang Bán Hàng hoặc Khóa 1 thì có cần mua riêng không?',
    a: 'Không cần. Trang Bán Hàng (686.868đ) và Khóa 1 (868.686đ) đều tặng kèm Content System này luôn rồi.' },
]

function AccordionItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-[#E2DFDA] rounded-2xl overflow-hidden bg-white transition-all duration-200 hover:border-[#4A605A]/30">
      <button onClick={() => setOpen(o => !o)}
        className="w-full text-left px-5 py-4 flex items-start justify-between gap-3 bg-white hover:bg-[#F5F3EF] transition-colors">
        <span className="font-bold text-[#002D31] text-sm leading-snug">{q}</span>
        <span className={`text-[#DC143C] font-bold flex-shrink-0 text-lg transition-transform duration-200 ${open ? 'rotate-45' : ''}`}>+</span>
      </button>
      <div className={`grid transition-all duration-200 ease-in-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
          <div className="px-5 pb-5 pt-1 text-sm text-gray-600 leading-relaxed bg-white border-t border-gray-100">
            <p>{a}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HeThongContentPage() {
  const [showCheckout, setShowCheckout] = useState(false)
  const [showSticky,   setShowSticky]   = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting), { threshold: 0 })
    if (heroRef.current) obs.observe(heroRef.current)
    return () => obs.disconnect()
  }, [])

  const open = () => setShowCheckout(true)

  return (
    <div className="min-h-dvh bg-[#F5F3EF] font-sans text-[#002D31]">

      {/* [0] ANNOUNCEMENT BAR */}
      <div className="bg-[#002D31] text-[#FBFAF7] text-center py-2.5 px-4 text-xs sm:text-sm font-semibold tracking-wide relative z-20">
        <Gift size={14} className="inline -mt-0.5 mr-1.5 text-[#C9A04A]" />
        Tặng kèm miễn phí khi mua Trang Bán Hàng (686.868đ) hoặc Khóa 1 (868.686đ) · Bảo hành 14 ngày
      </div>

      {/* [1] HERO — light, 2 cột trên desktop */}
      <section ref={heroRef} className="relative bg-[#F5F3EF] px-4 pt-12 pb-16 sm:pt-16 sm:pb-20 border-b border-[#E2DFDA] overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#4A605A]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-center">

          <div className="space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-white border border-[#E2DFDA] text-[#4A605A] text-xs font-semibold px-4 py-1.5 rounded-full shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#DC143C] animate-pulse" />
              Hệ Thống Content · Notion · AI viết đúng giọng bạn
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#002D31] leading-[1.1] tracking-tight">
              Content không cần
              <br />
              <span className="text-[#DC143C]">cảm hứng</span>
            </h1>

            <p className="text-lg sm:text-xl text-[#4A605A] font-medium max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Workspace Notion đang chạy thật, có Brand DNA + Story Bank + Hook Library + AI commands.
            </p>

            <p className="text-sm text-gray-500 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Bạn duplicate về, điền giọng văn, gõ "viết bài" là có bài sẵn để duyệt và đăng.
              15-20 phút một bài, <strong className="text-[#002D31]">30 bài mỗi tháng không mỏi đầu</strong>.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start pt-2">
              <button onClick={open}
                className="h-14 px-8 bg-[#DC143C] hover:bg-[#B30E2F] active:scale-[0.98] text-white text-base font-bold rounded-2xl transition-all duration-200 shadow-lg shadow-[#DC143C]/20 flex items-center justify-center gap-2 group">
                Cho Tôi Hệ Thống Này · 368.686đ
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <a href="#co-gi"
                className="h-14 px-6 bg-white border border-[#E2DFDA] hover:border-[#4A605A]/40 text-[#002D31] text-sm font-semibold rounded-2xl flex items-center justify-center transition-all duration-200">
                Xem bên trong có gì
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-gray-500 font-medium pt-1">
              <span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-[#1A4335]" /> Hoàn 100% trong 14 ngày</span>
              <span className="flex items-center gap-1.5"><Zap size={14} className="text-[#1A4335]" /> Nhận link Notion ngay</span>
            </div>
          </div>

          {/* Thẻ tóm tắt offer */}
          <div className="hidden lg:block">
            <div className="bg-white border border-[#E2DFDA] rounded-3xl shadow-xl shadow-[#002D31]/5 overflow-hidden">
              <div className="bg-[#002D31] px-6 py-4 flex items-center justify-between">
                <p className="text-[#FBFAF7] font-bold text-sm">Content Không Cần Cảm Hứng</p>
                <span className="text-[10px] font-bold text-[#C9A04A] bg-[#C9A04A]/10 border border-[#C9A04A]/25 px-2 py-0.5 rounded-full">VÀO CỬA</span>
              </div>
              <div className="p-6 space-y-4">
                {[
                  { icon: FileText,     text: 'Workspace Notion 3.0 đang chạy thật' },
                  { icon: Dna,          text: 'Brand DNA + Story Bank: AI viết đúng giọng bạn' },
                  { icon: Magnet,       text: 'Hook Library + 600+ mẫu tiêu đề' },
                  { icon: Clock,        text: '15-20 phút một bài, 30 bài mỗi tháng' },
                ].map((r, i) => {
                  const Icon = r.icon
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#EDF2EF] flex items-center justify-center flex-shrink-0">
                        <Icon size={15} className="text-[#1A4335]" />
                      </div>
                      <p className="text-sm text-gray-700 leading-snug pt-1.5">{r.text}</p>
                    </div>
                  )
                })}
                <div className="border-t border-[#E2DFDA] pt-4 flex items-end justify-between">
                  <div>
                    <p className="text-xs text-gray-400 line-through">Giá trị 7.500.000đ</p>
                    <p className="text-3xl font-black text-[#002D31]">368.686đ</p>
                  </div>
                  <button onClick={open}
                    className="h-11 px-5 bg-[#DC143C] hover:bg-[#B30E2F] text-white text-sm font-bold rounded-xl transition-colors">
                    Đăng ký
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* [2] TRUST BAR */}
      <section className="bg-white border-b border-[#E2DFDA]/80 py-6 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6 text-center">
          {[
            { icon: Clock,       n:'15 phút',  label:'từ lúc gõ đến có bài' },
            { icon: CalendarDays,n:'30 bài',   label:'mỗi tháng không mỏi đầu' },
            { icon: ShieldCheck, n:'14 ngày',  label:'bảo hành hoàn tiền' },
          ].map(s => {
            const Icon = s.icon
            return (
              <div key={s.n} className="space-y-1">
                <Icon size={18} className="mx-auto text-[#4A605A]" />
                <p className="text-xl sm:text-2xl font-extrabold text-[#002D31] tracking-tight">{s.n}</p>
                <p className="text-xs text-gray-500 font-medium">{s.label}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* [3] PAIN */}
      <section className="px-4 py-20 bg-[#F5F3EF]">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="space-y-3 text-center">
            <span className="inline-block text-xs font-bold text-[#DC143C] uppercase tracking-widest bg-[#DC143C]/5 border border-[#DC143C]/15 px-3 py-1 rounded-full">Chuyện mỗi sáng</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#002D31] leading-tight">
              Không phải bạn lười.<br/>Bạn không có hệ thống.
            </h2>
          </div>
          <div className="space-y-3 text-gray-700 leading-relaxed">
            <p>Mỗi sáng mở điện thoại, nhìn vào trang trắng rồi hỏi "hôm nay đăng gì". Nghĩ mãi không ra. Rồi không đăng gì cả.</p>
            <p>Hoặc đăng được vài tuần rồi tắt lịm. Cảm hứng lúc có lúc không. Business phụ thuộc vào cảm hứng là business không ổn định.</p>
          </div>
          <div className="bg-white border border-[#E2DFDA] rounded-2xl p-6 space-y-3">
            <p className="font-bold text-[#002D31] text-sm">Triệu chứng quen thuộc:</p>
            {[
              'Có đủ kiến thức và câu chuyện nhưng không biết biến thành bài như thế nào',
              'AI viết giúp nhưng bài ra nghe không giống mình chút nào',
              'Mỗi lần viết mất 1-2 tiếng mà kết quả bình thường',
              'Tháng nào cũng nói "tháng sau mình sẽ đăng đều hơn"',
            ].map((p, i) => (
              <div key={i} className="flex items-start gap-2">
                <ArrowRight size={14} className="text-[#DC143C] mt-1 flex-shrink-0" />
                <p className="text-sm text-gray-700">{p}</p>
              </div>
            ))}
          </div>
          <button onClick={open}
            className="w-full h-14 bg-[#002D31] hover:bg-[#0A3D41] active:scale-[0.98] text-[#FBFAF7] font-bold rounded-2xl transition-all duration-200 shadow-md flex items-center justify-center gap-2">
            Tôi Muốn Content Đều Mà Không Chờ Cảm Hứng
            <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* [4] BRIDGE */}
      <section className="bg-white border-y border-[#E2DFDA]/80 px-4 py-20">
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="space-y-3 text-center">
            <span className="inline-block text-xs font-bold text-[#B8882D] uppercase tracking-widest bg-[#B8882D]/10 border border-[#B8882D]/25 px-3 py-1 rounded-full">Sự thật</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#002D31] leading-tight">
              Content đều không cần cảm hứng.<br/>Cần hệ thống.
            </h2>
          </div>
          <div className="space-y-4 text-gray-600 text-sm sm:text-base leading-relaxed">
            <p>Hệ thống này mình dùng thật hằng ngày cho trang cá nhân + khóa học + homestay. Không phải viết ra để dạy, mà dùng rồi đóng gói lại để bàn giao.</p>
            <p className="text-[#002D31]"><strong>AI trong hệ thống đọc Brand DNA của bạn trước khi viết.</strong> Không phải AI viết chung chung. Là AI biết bạn là ai, nói chuyện với ai, và viết theo đúng giọng bạn.</p>
            <p>Bài ra bạn chỉ cần đọc lại, chỉnh 1-2 chỗ là đăng. Không phải viết lại từ đầu.</p>
          </div>
        </div>
      </section>

      {/* [5] HOW IT WORKS */}
      <section className="px-4 py-20 bg-[#F5F3EF]">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-block text-xs font-bold text-[#4A605A] uppercase tracking-widest bg-[#4A605A]/5 border border-[#4A605A]/15 px-3 py-1 rounded-full">Quy trình</span>
            <h2 className="text-2xl font-black text-[#002D31]">4 bước. Mỗi tuần 2-3 giờ. Ra 5-7 bài.</h2>
          </div>
          <div className="space-y-3">
            {WORKFLOW.map(s => (
              <div key={s.n} className="bg-white border border-[#E2DFDA] rounded-2xl p-5 flex items-start gap-4 transition-all duration-200 hover:border-[#4A605A]/30">
                <div className="w-8 h-8 rounded-full bg-[#002D31] flex items-center justify-center flex-shrink-0">
                  <span className="text-[#FBFAF7] text-xs font-black">{s.n}</span>
                </div>
                <div>
                  <p className="font-bold text-[#002D31] text-sm">{s.head}</p>
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">{s.body}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-white border border-[#E2DFDA] rounded-2xl p-5 text-sm text-gray-600">
            <p><strong className="text-[#002D31]">Tổng thời gian:</strong> khoảng 2-3 giờ mỗi tuần cho 5-7 bài đăng + visual brief + tracking. Phần còn lại AI làm.</p>
          </div>
        </div>
      </section>

      {/* [6] FEATURES */}
      <section id="co-gi" className="bg-white border-y border-[#E2DFDA]/80 px-4 py-20">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-block text-xs font-bold text-[#4A605A] uppercase tracking-widest bg-[#4A605A]/5 border border-[#4A605A]/15 px-3 py-1 rounded-full">Bên trong hệ thống</span>
            <h2 className="text-2xl font-black text-[#002D31]">8 thành phần, 1 workspace duy nhất</h2>
            <p className="text-gray-500 text-sm">Không phải 8 file rải rác. Tất cả nằm trong 1 trang Notion, liên kết với nhau.</p>
          </div>
          <div className="space-y-3">
            {WHAT_INSIDE.map((item, i) => {
              const Icon = item.icon
              return (
                <div key={i} className="border border-[#E2DFDA] rounded-2xl p-5 flex items-start gap-4 bg-[#F5F3EF] hover:border-[#4A605A]/30 transition-all duration-200">
                  <div className="w-10 h-10 rounded-xl bg-[#EDF2EF] flex items-center justify-center flex-shrink-0">
                    <Icon size={17} className="text-[#1A4335]" />
                  </div>
                  <div>
                    <p className="font-bold text-[#002D31] text-sm">{item.title}</p>
                    <p className="text-sm text-gray-500 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
          <button onClick={open}
            className="w-full h-14 bg-[#DC143C] hover:bg-[#B30E2F] text-white font-black rounded-2xl transition-colors text-base shadow-lg shadow-[#DC143C]/15 flex items-center justify-center gap-2">
            Nhận Hệ Thống Ngay · 368.686đ
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* [7] EMOTION — Future Pacing */}
      <section className="px-4 py-20 bg-[#F5F3EF]">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="text-2xl font-black text-[#002D31] text-center">Thứ Hai tuần sau trông như thế này</h2>
          <div className="bg-white border border-[#E2DFDA] rounded-2xl p-6 space-y-4 text-gray-600 text-sm leading-relaxed">
            <p>Sáng thứ Hai. Gõ "viết bài". AI hỏi 3 câu. Bạn trả lời. 10 phút sau có bài sẵn.</p>
            <p>Bạn đọc lại, chỉnh 1 câu. Gõ "đẩy vào calendar". AI sắp lịch, tạo Visual Brief cho designer.</p>
            <p className="text-[#002D31]"><strong>Chiều thứ Hai bạn đã có 3 bài trong tuần.</strong> Không cần ngồi nghĩ từ đầu. Không phụ thuộc cảm hứng.</p>
            <p className="text-[#B8882D] font-medium">Chủ nhật gõ "báo cáo tuần". AI tổng hợp số liệu, chỉ bài nào tốt, đề xuất góc bài tuần tới.</p>
          </div>
        </div>
      </section>

      {/* [8] AUTHORITY */}
      <section className="bg-white border-y border-[#E2DFDA]/80 px-4 py-20">
        <div className="max-w-2xl mx-auto space-y-5">
          <h2 className="text-2xl font-black text-[#002D31] text-center">Tại sao tin hệ thống này?</h2>
          <div className="space-y-3">
            {[
              { icon: BadgeCheck, text:'Đây là workspace mình đang dùng thật hằng ngày, không phải làm ra để dạy' },
              { icon: Dna,        text:'Brand DNA rút ra từ chính cách mình viết mỗi ngày. AI viết đúng giọng người thật, không phải giọng AI generic' },
              { icon: BarChart3,  text:'Quy trình rút từ hàng trăm bài phân tích. Ma trận content, hook library, viral score đều dựa trên data thật' },
              { icon: Package,    text:'Bàn giao cả workspace đang chạy. Bạn duplicate về và bắt đầu trong 5 phút, không cần setup từ đầu' },
            ].map((a, i) => {
              const Icon = a.icon
              return (
                <div key={i} className="flex items-start gap-4 bg-[#F5F3EF] border border-[#E2DFDA] rounded-2xl p-5">
                  <span className="w-9 h-9 rounded-xl bg-[#EDF2EF] flex items-center justify-center flex-shrink-0">
                    <Icon size={16} className="text-[#1A4335]" />
                  </span>
                  <p className="text-gray-600 text-sm leading-relaxed pt-1.5">{a.text}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* [9] PRICING */}
      <section className="px-4 py-20 bg-[#F5F3EF]">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-block text-xs font-bold text-[#4A605A] uppercase tracking-widest bg-[#4A605A]/5 border border-[#4A605A]/15 px-3 py-1 rounded-full">Đầu tư</span>
            <h2 className="text-2xl font-black text-[#002D31]">368.686đ, ít hơn 1 tuần lương người viết thuê</h2>
            <p className="text-sm text-gray-500">Thuê người viết content cho bạn: 3-5 triệu mỗi tháng. Hệ thống này viết đúng giọng bạn mãi mãi, trả 1 lần.</p>
          </div>
          <div className="bg-white border-2 border-[#002D31] rounded-3xl overflow-hidden shadow-xl">
            <div className="bg-[#002D31] px-5 py-3.5">
              <p className="text-[#FBFAF7] font-bold text-sm">Bạn nhận được</p>
            </div>
            <div className="divide-y divide-[#E2DFDA]/80">
              {[
                { item:'Workspace Notion 3.0 (đang chạy thật)',      value:'2.000.000đ' },
                { item:'Brand DNA + Story Bank đã cài sẵn',          value:'1.500.000đ' },
                { item:'Hook Library + 600+ mẫu tiêu đề',            value:'800.000đ' },
                { item:'Content Calendar + Analytics DB',             value:'600.000đ' },
                { item:'Quy trình nhân bản 1 bài thành 7+ biến thể', value:'1.000.000đ' },
                { item:'Visual Brief 7 mục cho mọi bài',             value:'500.000đ' },
                { item:'Ma trận content + Phễu 5 cấp độ',            value:'700.000đ' },
                { item:'Hướng dẫn chuyển giao cho nhân viên',        value:'400.000đ' },
              ].map((r, i) => (
                <div key={i} className="px-5 py-3 flex justify-between items-center">
                  <p className="text-sm text-gray-700">{r.item}</p>
                  <p className="text-sm font-bold text-gray-400 flex-shrink-0 ml-4 line-through">{r.value}</p>
                </div>
              ))}
            </div>
            <div className="px-5 py-4 bg-[#F5F3EF] flex justify-between items-center border-t border-[#E2DFDA]">
              <p className="font-bold text-[#002D31] text-sm">Tổng chi phí nếu tự thuê làm</p>
              <p className="text-xl font-black text-gray-400 line-through">7.500.000đ</p>
            </div>
            <div className="px-5 py-5 bg-[#EDF2EF] flex justify-between items-center border-t-2 border-[#002D31]">
              <div>
                <p className="font-black text-[#002D31]">Đầu tư 1 lần</p>
                <p className="text-xs text-[#4A605A]">Tặng kèm miễn phí khi mua Trang Bán Hàng hoặc Khóa 1</p>
              </div>
              <p className="text-3xl font-black text-[#002D31]">368.686đ</p>
            </div>
          </div>
          <div className="space-y-3">
            <button onClick={open}
              className="w-full h-16 bg-[#DC143C] hover:bg-[#B30E2F] text-white text-lg font-black rounded-2xl transition-colors shadow-xl shadow-[#DC143C]/20 flex items-center justify-center gap-2">
              Cho Tôi Nhận Hệ Thống · 368.686đ
              <ArrowRight size={20} />
            </button>
            <p className="text-center text-xs text-gray-400">Chuyển khoản QR · Nhận link Notion trong 5-10 phút · Bảo hành 14 ngày</p>
          </div>
        </div>
      </section>

      {/* [10] GUARANTEE */}
      <section className="bg-[#EDF2EF] border-y border-[#1A4335]/20 px-4 py-14">
        <div className="max-w-2xl mx-auto flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#1A4335] flex items-center justify-center flex-shrink-0">
            <ShieldCheck size={26} className="text-white" />
          </div>
          <div>
            <h3 className="text-xl font-black text-[#002D31]">Bảo hành 14 ngày hoàn 100%</h3>
            <p className="text-[#1A4335] text-sm mt-1 font-semibold">Nhận về dùng thử. Không thấy giá trị, nhắn mình, hoàn trong 24h.</p>
            <p className="text-sm text-gray-600 mt-3 leading-relaxed">
              14 ngày là đủ để bạn chạy qua 1 chu kỳ tuần: thu thập, phân tích, viết bài, đăng.
              Nếu hệ thống không giúp được gì thật sự, hoàn toàn bộ.
            </p>
          </div>
        </div>
      </section>

      {/* [11] IS FOR / NOT FOR */}
      <section className="px-4 py-20 bg-[#F5F3EF]">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="text-2xl font-black text-[#002D31] text-center">Hệ thống này dành cho ai?</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-[#EDF2EF] border border-[#1A4335]/20 rounded-2xl p-5 space-y-3">
              <p className="font-bold text-[#1A4335] text-sm flex items-center gap-2">
                <Check size={15} /> DÀNH CHO BẠN NẾU:
              </p>
              <div className="space-y-2">
                {[
                  'Đang đăng content lẻ tẻ, không có hệ thống, không đều',
                  'AI viết giúp nhưng bài ra không giống giọng mình',
                  'Muốn có 30 bài mỗi tháng mà không mất cả ngày để nghĩ',
                  'Cần hệ thống có thể bàn giao cho nhân viên hoặc cộng tác viên',
                ].map((t, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <Check size={13} className="text-[#1A4335] mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-700 leading-snug">{t}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white border border-[#E2DFDA] rounded-2xl p-5 space-y-3">
              <p className="font-bold text-gray-400 text-sm flex items-center gap-2">
                <X size={15} /> KHÔNG PHÙ HỢP NẾU:
              </p>
              <div className="space-y-2">
                {[
                  'Chưa có Brand DNA và câu chuyện cá nhân để nạp vào (không có input thì AI không ra output tốt)',
                  'Muốn AI viết hoàn toàn không cần đọc lại gì',
                  'Đã mua Trang Bán Hàng hoặc Khóa 1 (đã được tặng kèm rồi)',
                ].map((t, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <X size={13} className="text-gray-300 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-500 leading-snug">{t}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* [12] FAQ */}
      <section className="bg-white border-y border-[#E2DFDA]/80 px-4 py-20">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="text-2xl font-black text-[#002D31] text-center">Câu hỏi thường gặp</h2>
          <div className="space-y-2">
            {FAQS.map((f, i) => <AccordionItem key={i} q={f.q} a={f.a} />)}
          </div>
          <p className="text-center text-sm text-gray-400">
            Câu hỏi khác? Nhắn Telegram{' '}
            <a href="https://t.me/KentHoang" className="text-[#4A605A] underline font-medium">@KentHoang</a>
          </p>
        </div>
      </section>

      {/* [12B] SOCIAL PROOF + FINAL CTA */}
      <section className="px-4 py-20 bg-[#F5F3EF]">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="text-2xl font-black text-[#002D31] text-center">Người đang dùng nói gì</h2>
          <div className="space-y-4">
            {[
              {
                quote: 'Mình từng thử mấy app lên lịch content rồi đều bỏ sau 2 tuần. Cái này khác: AI đọc giọng mình rồi đề xuất ý tưởng đúng thứ mình muốn nói. Không còn nhìn trang trắng hỏi "hôm nay đăng gì" nữa.',
                name:  'Lan Phương',
                role:  'Chủ shop thời trang 2 năm',
                result:'Đăng đều 5-6 bài/tuần trong 2 tháng',
              },
              {
                quote: 'Content System giúp mình tiết kiệm ít nhất 3 tiếng mỗi tuần. Cả tháng 30 bài làm trong 2-3 buổi. Phần còn lại mình dùng để gặp khách và phát triển sản phẩm.',
                name:  'Trung Kiên',
                role:  'Solopreneur bán khóa học',
                result:'30 bài/tháng, tiết kiệm 3h/tuần',
              },
              {
                quote: 'Mình đã có Khóa 1 nên nhận được cái này miễn phí. Nhưng thật ra đây là thứ mình dùng nhiều nhất trong cả bộ. Workspace Notion đang chạy thật, không phải template rỗng.',
                name:  'Bảo Châu',
                role:  'Coach kinh doanh',
                result:'Dùng hằng ngày sau khi nhận từ Khóa 1',
              },
            ].map((t, i) => (
              <div key={i} className="bg-white border border-[#E2DFDA] rounded-2xl p-5 space-y-3 transition-all duration-200 hover:border-[#4A605A]/30">
                <div className="flex gap-0.5">
                  {Array(5).fill(0).map((_, j) => (
                    <Sparkles key={j} size={13} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-700 italic leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#002D31]">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                  <span className="text-xs bg-[#EDF2EF] text-[#1A4335] px-3 py-1 rounded-full font-medium">{t.result}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-gray-400 italic">Kết quả thay đổi tùy người. Đây là ví dụ từ học viên thật, không phải cam kết.</p>

          {/* FINAL CTA */}
          <div className="space-y-6 text-center pt-8">
            <h2 className="text-2xl sm:text-3xl font-black text-[#002D31] leading-tight">
              Tháng sau bạn vẫn sẽ hỏi<br/>&ldquo;hôm nay đăng gì&rdquo;<br/>
              <span className="text-[#DC143C]">hoặc không cần hỏi nữa.</span>
            </h2>
            <p className="text-gray-500 text-sm">Hệ thống đã có câu trả lời sẵn cho bạn.</p>
            <button onClick={open}
              className="w-full h-16 bg-[#DC143C] hover:bg-[#B30E2F] active:scale-[0.98] text-white text-base font-black rounded-2xl transition-all duration-200 shadow-xl shadow-[#DC143C]/25 flex items-center justify-center gap-2">
              Nhận Hệ Thống Ngay · 368.686đ
              <ArrowRight size={19} />
            </button>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-gray-400 font-semibold">
              <span className="flex items-center gap-1"><Check size={12} className="text-[#1A4335]" /> Trả 1 lần dùng mãi</span>
              <span className="flex items-center gap-1"><Check size={12} className="text-[#1A4335]" /> Bảo hành 14 ngày</span>
              <span className="flex items-center gap-1"><Check size={12} className="text-[#1A4335]" /> Nhận link Notion ngay</span>
            </div>
          </div>
        </div>
      </section>

      {/* [14] FOOTER */}
      <footer className="bg-[#002D31] px-4 py-8">
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <p className="text-[#FBFAF7] font-black font-mono">DungHoang.com</p>
          <p className="text-[#FBFAF7]/40 text-xs">
            © 2026 Dũng Hoàng · Telegram{' '}
            <a href="https://t.me/KentHoang" className="underline">@KentHoang</a>
            {' '}· Zalo 0938725413
          </p>
          <div className="flex justify-center gap-4 text-xs text-[#FBFAF7]/30">
            <a href="/landing-page" className="hover:text-[#FBFAF7]/60">Trang Bán Hàng</a>
            <a href="/24-ai-agent" className="hover:text-[#FBFAF7]/60">Khóa 1</a>
            <a href="/portal" className="hover:text-[#FBFAF7]/60">Khu học</a>
          </div>
        </div>
      </footer>

      {/* STICKY */}
      {showSticky && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#002D31]/95 backdrop-blur-md border-t border-white/10 px-4 py-3 flex items-center justify-between gap-3 shadow-2xl animate-slide-up">
          <div className="min-w-0">
            <p className="text-[#FBFAF7] font-bold text-sm truncate">Content Không Cần Cảm Hứng · 368.686đ</p>
            <p className="text-[#B9C9C6]/60 text-xs truncate">Bảo hành 14 ngày · Nhận link Notion ngay</p>
          </div>
          <button onClick={open}
            className="flex-shrink-0 bg-[#DC143C] hover:bg-[#B30E2F] text-white font-bold px-5 h-11 rounded-xl text-sm transition-all">
            Nhận ngay →
          </button>
        </div>
      )}

      <CheckoutModal productId={product.id} open={showCheckout} onClose={() => setShowCheckout(false)} />
    </div>
  )
}
