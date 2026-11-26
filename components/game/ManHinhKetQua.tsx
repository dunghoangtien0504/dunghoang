'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Clock,
  Landmark,
  Receipt,
  RotateCcw,
  Share2,
  Sparkles,
  TrendingUp,
  Trophy,
  type LucideIcon,
} from 'lucide-react'
import type { TrangThaiGame } from '@/lib/game/types'
import { dinhDangTien } from '@/lib/game/data'
import { tinhBangTaiChinh, tinhKetQua } from '@/lib/game/engine'
import { trackLead } from '@/lib/fbq'

export default function ManHinhKetQua({
  state,
  onChoiLai,
}: {
  state: TrangThaiGame
  onChoiLai: () => void
}) {
  const kq = tinhKetQua(state)
  const toi = state.nguoiChoi[0]
  const nguoiThang = state.nguoiChoi.find(p => p.id === state.nguoiThang)
  const mayThang = !!nguoiThang && nguoiThang.laMay

  const [ten, setTen] = useState('')
  const [email, setEmail] = useState('')
  const [dienThoai, setDienThoai] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [xong, setXong] = useState(false)
  const [loi, setLoi] = useState('')

  async function guiLead(e: React.FormEvent) {
    e.preventDefault()
    setLoi('')
    if (!email.trim()) {
      setLoi('Cho mình xin email để mở bảng kế hoạch nhé.')
      return
    }
    setDangGui(true)
    try {
      const res = await fetch('/api/game-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ten: ten.trim(),
          email: email.trim(),
          dienThoai: dienThoai.trim(),
          ketQua: {
            thangCuoc: kq.thangCuoc,
            soThang: kq.thang,
            phanTram: kq.phanTram,
            nghe: toi.ngheId,
          },
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gửi không được, thử lại giúp mình nhé.')
      trackLead({ content_name: 'game-thoat-kiep-lam-thue' })
      setXong(true)
    } catch (err) {
      setLoi(err instanceof Error ? err.message : 'Có lỗi xảy ra.')
    } finally {
      setDangGui(false)
    }
  }

  const linkChiaSe = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    'https://www.dunghoang.com/thoat-kiep-lam-thue'
  )}`

  return (
    <div className="tkl-giay min-h-dvh">
      <div className="mx-auto max-w-2xl px-4 py-10">
        {/* ── Kết quả ── */}
        <div className="tkl-hien">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] ${
              kq.thangCuoc
                ? 'border-success/25 bg-success-light text-success'
                : 'border-warning/25 bg-warning-light text-[#5F5D08]'
            }`}
          >
            {kq.thangCuoc ? (
              <Trophy aria-hidden strokeWidth={2.2} className="h-3.5 w-3.5" />
            ) : (
              <Clock aria-hidden strokeWidth={2.2} className="h-3.5 w-3.5" />
            )}
            {kq.thangCuoc ? 'Bạn đã thoát' : mayThang ? 'Có người về đích trước' : 'Hết thời gian'}
          </span>

          <h2 className="mt-4 text-[1.9rem] font-bold leading-[1.12] text-brand-dark sm:text-4xl">
            {kq.thangCuoc ? (
              <>
                Bạn mất <span className="text-brand-accent">{kq.moTaThoiGian}</span> để không còn phải
                đi làm vì tiền
              </>
            ) : (
              <>
                Sau {kq.moTaThoiGian}, bạn đi được{' '}
                <span className="text-brand-accent">{kq.phanTram}%</span> quãng đường
              </>
            )}
          </h2>

          {/* Thanh quãng đường đã đi */}
          <div className="mt-5">
            <div className="relative h-3.5 overflow-hidden rounded-full bg-surface-3">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-brand-olive to-success"
                style={{ width: `${Math.min(100, kq.phanTram)}%` }}
              />
            </div>
            <p className="tkl-so mt-1.5 flex justify-between text-[11px] text-text-muted">
              <span>Bắt đầu</span>
              <span>Tự do tài chính</span>
            </p>
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-text-secondary">{kq.nhanXet}</p>
        </div>

        {/* ── Số liệu ── */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <OSo Icon={TrendingUp} nhan="Thu nhập thụ động" gia={dinhDangTien(kq.thuNhapThuDong)} tot />
          <OSo Icon={Receipt} nhan="Chi phí mỗi tháng" gia={dinhDangTien(kq.tongChiPhi)} />
          <OSo Icon={Landmark} nhan="Tài sản đang nắm" gia={dinhDangTien(kq.giaTriTaiSan)} />
          <OSo Icon={Receipt} nhan="Nợ còn lại" gia={dinhDangTien(kq.tongNo)} />
        </div>

        {/* ── Bảng xếp hạng ── */}
        {state.nguoiChoi.length > 1 && (
          <section className="tkl-the mt-3 overflow-hidden">
            <h3 className="border-b border-border/70 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Bảng xếp hạng
            </h3>
            <ul className="divide-y divide-border/70">
              {[...state.nguoiChoi]
                .sort((a, b) => tinhBangTaiChinh(b).phanTramTuDo - tinhBangTaiChinh(a).phanTramTuDo)
                .map((p, i) => (
                  <li key={p.id} className="flex items-center gap-2.5 px-4 py-2.5 text-sm">
                    <span className="tkl-so w-4 font-semibold text-text-muted">{i + 1}</span>
                    <span
                      style={{ background: p.mau }}
                      aria-hidden
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                    />
                    <span
                      className={`min-w-0 flex-1 truncate ${
                        p.laMay ? 'text-text-secondary' : 'font-semibold text-brand-dark'
                      }`}
                    >
                      {p.ten}
                      {!p.laMay && ' (bạn)'}
                    </span>
                    <span className="tkl-so font-semibold text-brand-accent">
                      {Math.round(tinhBangTaiChinh(p).phanTramTuDo)}%
                    </span>
                  </li>
                ))}
            </ul>
          </section>
        )}

        {/* ── Thu lead ── */}
        {!xong ? (
          <section className="tkl-the mt-8 border-2 border-brand-border/25 p-5 sm:p-7">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-olive">
              <Sparkles aria-hidden strokeWidth={2.2} className="h-3.5 w-3.5" />
              Bước tiếp theo
            </span>
            <h3 className="mt-2 text-xl font-bold leading-snug text-brand-dark">
              Ngoài đời bạn đang mất bao lâu?
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
              Ván này chạy trên số liệu giả định. Để lại email là mình mở ngay bảng kế hoạch dòng tiền:
              bạn điền lương và chi phí thật của mình vào, nó tính ra bạn còn cách cái đích này bao xa.
              Link cũng được gửi vào email để bạn mở lại lúc khác.
            </p>

            <form onSubmit={guiLead} className="mt-5 space-y-2.5">
              <div>
                <label htmlFor="lead-ten" className="sr-only">
                  Tên bạn
                </label>
                <input
                  id="lead-ten"
                  value={ten}
                  onChange={e => setTen(e.target.value)}
                  placeholder="Tên bạn"
                  autoComplete="name"
                  className="tkl-focus min-h-[52px] w-full rounded-xl border border-border bg-surface-2 px-4 text-base focus:border-brand-border focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="lead-email" className="sr-only">
                  Email nhận bảng kế hoạch
                </label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Email nhận bảng kế hoạch"
                  autoComplete="email"
                  aria-describedby={loi ? 'lead-loi' : undefined}
                  aria-invalid={!!loi}
                  className="tkl-focus min-h-[52px] w-full rounded-xl border border-border bg-surface-2 px-4 text-base focus:border-brand-border focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="lead-dt" className="sr-only">
                  Số điện thoại, không bắt buộc
                </label>
                <input
                  id="lead-dt"
                  type="tel"
                  value={dienThoai}
                  onChange={e => setDienThoai(e.target.value)}
                  placeholder="Số điện thoại (không bắt buộc)"
                  autoComplete="tel"
                  className="tkl-focus min-h-[52px] w-full rounded-xl border border-border bg-surface-2 px-4 text-base focus:border-brand-border focus:outline-none"
                />
              </div>

              {loi && (
                <p id="lead-loi" role="alert" className="text-sm text-danger">
                  {loi}
                </p>
              )}

              <button
                type="submit"
                disabled={dangGui}
                className="tkl-cham tkl-focus inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-brand-accent px-4 text-base font-semibold text-white shadow-btn hover:bg-primary-dark disabled:opacity-50"
              >
                {dangGui ? 'Đang gửi...' : 'Mở bảng kế hoạch cho tôi'}
                {!dangGui && <ArrowRight aria-hidden strokeWidth={2.5} className="h-4 w-4" />}
              </button>
              <p className="text-center text-xs text-text-muted">
                Mình không gửi rác. Muốn thôi nhận thì bấm huỷ trong bất kỳ email nào.
              </p>
            </form>
          </section>
        ) : (
          <section className="tkl-hien mt-8 rounded-[0.875rem] border-2 border-success/30 bg-success-light p-5 sm:p-7">
            <h3 className="text-xl font-bold text-success">Xong rồi, bảng kế hoạch mở được luôn</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
              Bấm nút dưới để điền số thật của bạn vào. Link cũng đã gửi vào email, nếu không thấy thì
              ngó qua mục Quảng cáo hoặc Spam giùm mình.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Link
                href="/thoat-kiep-lam-thue/ke-hoach"
                className="tkl-cham tkl-focus inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-brand-accent px-4 font-semibold text-white shadow-btn hover:bg-primary-dark"
              >
                Mở bảng kế hoạch dòng tiền
                <ArrowRight aria-hidden strokeWidth={2.5} className="h-4 w-4" />
              </Link>
              <Link
                href="/24-ai-agent"
                className="tkl-cham tkl-focus inline-flex min-h-[52px] items-center justify-center rounded-xl border border-success/40 px-4 font-semibold text-success hover:bg-white/60"
              >
                Xem mình đang làm gì
              </Link>
            </div>
          </section>
        )}

        {/* ── Hành động phụ ── */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onChoiLai}
            className="tkl-cham tkl-focus inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-[#FFFDF8] font-semibold text-text-secondary hover:bg-surface-3"
          >
            <RotateCcw aria-hidden strokeWidth={2} className="h-4 w-4" />
            Chơi lại với nghề khác
          </button>
          <a
            href={linkChiaSe}
            target="_blank"
            rel="noopener noreferrer"
            className="tkl-cham tkl-focus inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-[#FFFDF8] font-semibold text-text-secondary hover:bg-surface-3"
          >
            <Share2 aria-hidden strokeWidth={2} className="h-4 w-4" />
            Thách bạn bè chơi thử
          </a>
        </div>
      </div>
    </div>
  )
}

function OSo({
  Icon,
  nhan,
  gia,
  tot,
}: {
  Icon: LucideIcon
  nhan: string
  gia: string
  tot?: boolean
}) {
  return (
    <div className="tkl-the p-3">
      <p className="flex items-center gap-1.5 text-[11px] leading-tight text-text-muted">
        <Icon aria-hidden strokeWidth={2} className="h-3.5 w-3.5 shrink-0" />
        {nhan}
      </p>
      <p className={`tkl-so mt-1 font-bold ${tot ? 'text-success' : 'text-brand-dark'}`}>{gia}</p>
    </div>
  )
}
