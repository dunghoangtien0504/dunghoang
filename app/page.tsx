import Link from 'next/link'
import { ArrowRight, BookOpen, Users, CheckCircle, Newspaper } from 'lucide-react'
import { getRecentPosts } from '@/lib/posts'
import SiteNav from '@/components/SiteNav'
import { PRODUCTS as SW, formatVND } from '@/lib/products'
import MetaPixel from '@/components/MetaPixel'
import AffiliateTracker from '@/components/AffiliateTracker'
import FloatingButtons from '@/components/FloatingButtons'

export const metadata = {
  title: 'DungHoang.com — 24 AI Agent for Business',
  description: 'Bộ 24 AI agent giúp solopreneur tự vận hành hệ thống bán hàng mà không cần thuê đội ngũ.',
}

const PRODUCTS = [
  {
    badge: 'Mới · 99k',
    badgeColor: 'bg-[#E6F7F1] text-[#0D6E4D]',
    name: 'Setup Meta AI Agent',
    desc: 'Cài AI trả lời tự động cho Messenger Fanpage. Không cần code. Setup 30 phút, AI chạy 24/7.',
    price: '99.000đ',
    cta: 'Xem chi tiết',
    href: '/meta-ai-agent',
    icon: <BookOpen className="w-5 h-5" />,
  },
  {
    badge: 'Vào cửa',
    badgeColor: 'bg-[#FFF8E6] text-[#8A6620]',
    name: 'Content Không Cần Cảm Hứng',
    desc: 'Workspace Notion + AI viết đúng giọng bạn. Gõ "viết bài" là có bài sẵn để đăng.',
    price: '368.686đ',
    cta: 'Xem chi tiết',
    href: '/he-thong-content',
    icon: <BookOpen className="w-5 h-5" />,
  },
  {
    badge: 'Phổ biến nhất',
    badgeColor: 'bg-[#EDF3FF] text-[#2B5BB8]',
    name: 'Landing Page Siêu Chuyển Đổi',
    desc: 'Vibe Coding + 8 skill file. 10 buổi thực hành. Cuối khóa có landing page thật đang chạy.',
    price: '686.868đ',
    cta: 'Xem chi tiết',
    href: '/khoa-landing-page',
    icon: <BookOpen className="w-5 h-5" />,
  },
  {
    badge: 'Bộ đầy đủ',
    badgeColor: 'bg-[#EDF2EF] text-[#1A4335]',
    name: '24 AI Agent for Business',
    desc: 'Toàn bộ 24 AI agent tự học. Tặng kèm Content System + Landing Page skill.',
    price: '868.686đ',
    cta: 'Xem chi tiết',
    href: '/24-ai-agent',
    icon: <BookOpen className="w-5 h-5" />,
  },
  {
    badge: 'Hội Đồng AI',
    badgeColor: 'bg-[#FFF8E0] text-[#B8882D]',
    name: 'Hội Đồng Cố Vấn AI',
    desc: '5 giám đốc AI (CEO/CFO/CMO/CCO/CHRO) + 24 agent — họp chiến lược mỗi thứ 2, bộ máy tự chạy 90%.',
    price: '2.868.686đ',
    cta: 'Xem chi tiết',
    href: '/hoi-dong-co-van',
    icon: <Users className="w-5 h-5" />,
  },
  {
    badge: 'Có đội trưởng',
    badgeColor: 'bg-[#F0EDF8] text-[#5B3DA8]',
    name: 'Coaching — Cầm Tay Chỉ Việc',
    desc: '24 AI agent + 1 buổi Soi Hệ Thống 1-kèm-1 với Dũng. Dũng ngồi cùng bạn, chỉ đúng chỗ cần fix.',
    price: '3.868.686đ',
    cta: 'Xem chi tiết',
    href: '/coaching',
    icon: <Users className="w-5 h-5" />,
  },
]

export default function HomePage() {
  const recentPosts = getRecentPosts(3)

  return (
    <div className="min-h-dvh bg-[#FBFAF7] font-sans">
      <MetaPixel />
      <AffiliateTracker />
      <SiteNav />

      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="inline-flex items-center gap-2 text-[#4A605A] font-mono text-[11px] font-medium uppercase tracking-widest px-3 py-1.5 rounded-full border border-[#E2DFDA] bg-white">
          <span className="w-1.5 h-1.5 rounded-full bg-[#DC143C]" />
          Hơn 600 solopreneur đang dùng
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-[#002D31] leading-[1.08] tracking-tight">
          24 AI Agent
          <br />
          <span className="font-serif italic font-medium text-[#DC143C]">for Business</span>
        </h1>
        <p className="text-[#4A605A] text-lg max-w-2xl mx-auto leading-relaxed">
          Không phải lý thuyết AI. Mỗi skill có output cụ thể: trang bán hàng,
          email tự động, chatbot, ads... tạo thành hệ thống tự chạy mà không cần thuê đội ngũ.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/24-ai-agent"
            className="inline-flex items-center justify-center gap-2 h-12 px-6 bg-[#DC143C] hover:bg-[#B30E2F] text-white font-bold rounded-xl transition-all shadow-lg"
          >
            Xem 24 AI Agent
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/coaching"
            className="inline-flex items-center justify-center gap-2 h-12 px-6 bg-white hover:bg-[#F5F3EF] text-[#002D31] font-semibold rounded-xl border border-[#E2DFDA] transition-colors"
          >
            Khóa 2 — Có Đội Trưởng
          </Link>
        </div>
      </section>

      {/* ── Products ── featured Khóa 1 + others below ─────────── */}
      <section className="max-w-4xl mx-auto px-4 pb-16 space-y-3">
        {/* Featured: Khóa 1 */}
        {(() => {
          const p = PRODUCTS[2]
          return (
            <div className="bg-[#002D31] border border-[#002D31] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold bg-[#DC143C] text-white px-2.5 py-1 rounded-full">{p.badge}</span>
                  <span className="text-[#B8882D] text-xs font-semibold">— SOP mình đang dùng thật mỗi ngày</span>
                </div>
                <p className="font-black text-[#FBFAF7] text-xl leading-snug">{p.name}</p>
                <p className="text-sm text-[#B9C9C6] leading-relaxed max-w-md">{p.desc}</p>
              </div>
              <div className="flex flex-col items-start sm:items-end gap-3 flex-shrink-0">
                <p className="font-black text-[#FBFAF7] text-2xl font-mono">{p.price}</p>
                <Link href={p.href}
                  className="h-12 px-6 bg-[#DC143C] hover:bg-[#B30E2F] active:scale-[0.97] text-white font-bold text-sm rounded-xl transition-all flex items-center gap-2 whitespace-nowrap">
                  {p.cta} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )
        })()}

        {/* Secondary: 4 others */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[PRODUCTS[0], PRODUCTS[1], PRODUCTS[3], PRODUCTS[4], PRODUCTS[5]].map((p, i) => (
            <div key={i}
              className="bg-white border border-[#E2DFDA] rounded-2xl p-4 space-y-3 hover:border-[#4A605A]/40 hover:shadow-sm transition-all flex flex-col">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full self-start ${p.badgeColor}`}>{p.badge}</span>
              <div className="flex-1 space-y-1">
                <p className="font-bold text-[#002D31] text-sm leading-snug">{p.name}</p>
                <p className="text-xs text-[#4A605A] leading-relaxed">{p.desc}</p>
              </div>
              <div className="flex items-center justify-between">
                <p className="font-bold text-[#002D31]">{p.price}</p>
                <Link href={p.href}
                  className="h-9 px-4 bg-[#002D31] hover:bg-[#1A4335] text-[#FBFAF7] font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5">
                  {p.cta} <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Phần mềm: bán riêng, không nằm trong bậc thang khóa học */}
        <Link href="/phan-mem"
          className="group flex flex-col sm:flex-row sm:items-center gap-4 bg-[#EDF2EF] border border-[#1A4335]/15 rounded-2xl p-5 hover:border-[#1A4335]/40 transition-colors">
          <div className="flex-1 space-y-1">
            <p className="font-bold text-[#002D31]">Phần mềm quản lý: CRM, ERP, Mini App</p>
            <p className="text-sm text-[#4A605A] leading-relaxed">Mua một lần, cài trên máy của bạn. Mua lẻ từ {formatVND(SW['mini-app-cong-ty'].price)}, trọn bộ {formatVND(SW['combo-phan-mem'].price)}.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A4335]">Xem phần mềm <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" /></span>
        </Link>
      </section>

      {/* ── Social proof ───────────────────────────────────────── */}
      <section className="bg-[#002D31] py-12">
        <div className="max-w-4xl mx-auto px-4 space-y-8">
          <p className="text-center text-[#B8882D] text-sm font-semibold uppercase tracking-wider">
            Tại sao người kinh doanh một mình chọn Biệt Đội AI Agent
          </p>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              ['24 AI agent', 'Mỗi agent thay 1 nhân sự. Cả bộ thay cả đội.'],
              ['30 ngày', 'Cam kết Khóa 2: dựng xong hệ thống tự chạy hoặc mình sửa cùng.'],
              ['14 ngày BH', 'Hoàn 100% không hỏi lý do nếu không phù hợp.'],
            ].map(([num, desc], i) => (
              <div key={i} className="text-center space-y-2">
                <p className="text-3xl font-bold text-[#FBFAF7]">{num}</p>
                <p className="text-sm text-[#B9C9C6] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why ────────────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 py-14 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-[#002D31]">Mình là ai và tại sao làm cái này</h2>
        </div>
        <div className="bg-white border border-[#E2DFDA] rounded-3xl p-8 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#002D31] flex items-center justify-center flex-shrink-0">
              <span className="text-[#FBFAF7] font-bold text-xl font-mono">DH</span>
            </div>
            <div>
              <p className="font-bold text-[#002D31]">Dũng Hoàng</p>
              <p className="text-sm text-[#6B6B6B]">Solopreneur. Đang dùng AI để vận hành mọi thứ một mình.</p>
            </div>
          </div>
          <p className="text-[#4A605A] leading-relaxed text-sm">
            Mình không phải chuyên gia AI hay giảng viên. Mình đang kinh doanh một mình, vận hành homestay,
            build DungHoang.com, và dùng AI để làm phần lớn những việc mà trước đây cần cả đội.
          </p>
          <p className="text-[#4A605A] leading-relaxed text-sm">
            24 AI agent này là những gì mình đang dùng thật. Mình chia sẻ lại vì nghĩ người kinh doanh
            một mình deserves biết những công cụ này. Không phải để "học AI cho vui" mà để dùng
            ngay vào việc kinh doanh thật.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {['Không xưng thầy/chuyên gia', 'Đang dùng thật', 'Hơn 600 học viên', 'BH 14 ngày'].map((tag, i) => (
              <span key={i} className="text-xs bg-[#EDF2EF] text-[#1A4335] px-2.5 py-1 rounded-full border border-[#1A4335]/20">
                <CheckCircle className="w-3 h-3 inline mr-1" />
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ──────────────────────────────────────────── */}
      <section className="max-w-2xl mx-auto px-4 pb-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-[#002D31]">Bắt đầu từ đâu?</h2>
        <p className="text-[#4A605A] text-sm">
          Khóa 1 tự học theo nhịp của bạn. Khóa 2 có thêm AI Agent cài riêng cho business của bạn.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/24-ai-agent"
            className="inline-flex items-center gap-2 h-14 px-8 bg-[#DC143C] hover:bg-[#B30E2F] active:scale-[0.97] text-white font-bold rounded-2xl transition-all shadow-lg text-base"
          >
            Khóa 1 — 868.686đ
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/coaching"
            className="inline-flex items-center gap-2 h-14 px-8 bg-white hover:bg-[#F5F3EF] text-[#002D31] font-semibold rounded-2xl border border-[#E2DFDA] transition-colors text-sm"
          >
            Khóa 2 — Có Đội Trưởng
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── Blog preview ───────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 pb-16 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-[#4A605A]" />
            <h2 className="font-bold text-[#002D31]">Bài viết mới nhất</h2>
          </div>
          <Link href="/tin-tuc" className="text-sm text-[#4A605A] font-medium hover:text-[#002D31] flex items-center gap-1">
            Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {recentPosts.map(post => (
            <Link
              key={post.slug}
              href={`/tin-tuc/${post.slug}`}
              className="bg-white border border-[#E2DFDA] rounded-2xl p-5 space-y-3 hover:border-[#4A605A]/40 hover:shadow-sm transition-all group flex flex-col"
            >
              <span className="text-xs text-[#4A605A] bg-[#EDF2EF] px-2.5 py-1 rounded-full self-start">
                {post.category}
              </span>
              <p className="font-bold text-[#002D31] text-sm leading-snug flex-1 group-hover:text-[#4A605A] transition-colors">
                {post.title}
              </p>
              <div className="flex items-center justify-between text-xs text-[#6B6B6B]">
                <span>{post.readMin} phút đọc</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#4A605A]" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer className="border-t border-[#E2DFDA] py-8">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[#6B6B6B]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-[#002D31] flex items-center justify-center">
              <span className="text-[#FBFAF7] font-bold text-xs font-mono">DH</span>
            </div>
            <span>DungHoang.com</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/coaching" className="hover:text-[#4A605A]">Khóa 2</Link>
            <Link href="/he-thong-content" className="hover:text-[#4A605A]">Content System</Link>
            <Link href="/mini-trang-ban-hang" className="hover:text-[#4A605A]">Trang Bán Hàng</Link>
            <Link href="/24-ai-agent" className="hover:text-[#4A605A]">24 AI Agent</Link>
            <Link href="/coaching" className="hover:text-[#4A605A]">Có Đội</Link>
            <Link href="/phan-mem" className="hover:text-[#4A605A]">Phần mềm</Link>
            <Link href="/portal" className="hover:text-[#4A605A]">Portal học viên</Link>
          </div>
        </div>
      </footer>

      <FloatingButtons />
    </div>
  )
}
