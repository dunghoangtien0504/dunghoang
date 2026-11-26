'use client'

import { useState } from 'react'
import { ArrowRight, Baby, Check, Target } from 'lucide-react'
import { CHI_PHI_MOI_CON, DANH_SACH_NGHE, dinhDangTien } from '@/lib/game/data'
import { iconNghe } from './bieu-tuong'

export default function ManHinhChonNghe({
  onBatDau,
}: {
  onBatDau: (ngheId: string, ten: string, soDoiThu: number) => void
}) {
  const [ngheId, setNgheId] = useState('')
  const [ten, setTen] = useState('')
  const [soDoiThu, setSoDoiThu] = useState(2)

  const ngheDangChon = DANH_SACH_NGHE.find(n => n.id === ngheId)

  return (
    <div className="tkl-giay min-h-dvh pb-32 lg:pb-16">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        {/* ── Mở đầu: hai cột lệch, không căn giữa toàn bộ ── */}
        <header className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-olive">
              Trò chơi dòng tiền phiên bản Việt Nam
            </p>
            <h1 className="mt-2.5 text-[2.1rem] font-bold leading-[1.08] text-brand-dark sm:text-5xl lg:text-[3.4rem]">
              Bạn mất bao lâu để
              <br />
              <span className="text-brand-accent">thoát kiếp làm thuê</span>?
            </h1>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-text-secondary sm:text-base">
              Có lương, có tiền nhà, có nợ trả góp, có ba mẹ phải biếu. Nhiệm vụ chỉ một: xây cho được
              số tài sản đẻ ra tiền đủ nuôi toàn bộ chi phí của mình.
            </p>
          </div>

          <ol className="tkl-the divide-y divide-border/70 overflow-hidden">
            {[
              ['Đổ xúc xắc, đi vòng', 'Qua ô Ngày Lương là một quý trôi qua. Dòng tiền dương thì tiền vào, âm thì phải vay.'],
              ['Gặp cơ hội thì cân nhắc', 'Dãy trọ, xe tải, quán trà sữa, cổ phiếu, vàng. Có thứ đẻ ra tiền, có thứ chỉ chờ bán.'],
              ['Thắng khi thụ động phủ hết chi', 'Không phải khi có nhiều tiền nhất. Mà khi ngừng đi làm bạn vẫn sống được.'],
            ].map(([tieuDe, moTa], i) => (
              <li key={tieuDe} className="flex gap-3 px-4 py-3">
                <span className="tkl-so mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-dark text-xs font-bold text-brand-bg">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-[13px] font-bold text-brand-dark">{tieuDe}</span>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-text-secondary">{moTa}</span>
                </span>
              </li>
            ))}
          </ol>
        </header>

        <p className="mt-4 rounded-xl border border-border bg-surface-2 px-4 py-3 text-[13px] leading-relaxed text-text-muted">
          Nói cho sòng phẳng: tỷ suất sinh lời của tài sản trong game được đặt cao hơn ngoài đời để một
          ván chơi gọn trong khoảng hai mươi phút. Ngoài đời con số thật thấp hơn nhiều. Chơi xong bạn
          sẽ được mở bảng kế hoạch để tính lại bằng lương và chi phí thật của mình.
        </p>

        {/* ── Chọn nghề ── */}
        <div className="mt-10 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-brand-dark">Bạn bắt đầu từ đâu?</h2>
            <p className="mt-0.5 text-sm text-text-secondary">
              Số liệu theo mặt bằng Việt Nam. Lương cao chưa chắc dễ thắng.
            </p>
          </div>
          <span className="tkl-so hidden shrink-0 text-sm text-text-muted sm:block">
            {DANH_SACH_NGHE.length} nghề
          </span>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {DANH_SACH_NGHE.map(n => {
            const chi =
              n.chiPhi.reduce((s, c) => s + c.soTien, 0) +
              n.no.reduce((s, x) => s + x.traHangThang, 0) +
              n.soCon * CHI_PHI_MOI_CON
            const conLai = n.luong - chi
            const tyLeChi = Math.min(100, (chi / n.luong) * 100)
            const chon = ngheId === n.id
            const Icon = iconNghe(n.id)

            return (
              <button
                key={n.id}
                type="button"
                onClick={() => setNgheId(n.id)}
                aria-pressed={chon}
                className={`tkl-cham tkl-focus relative overflow-hidden rounded-[0.875rem] border p-4 text-left ${
                  chon
                    ? 'border-brand-accent bg-[#FCEBE4] shadow-card-md'
                    : 'border-[#E2DCCC] bg-[#FFFDF8] shadow-card hover:border-brand-border/45'
                }`}
              >
                {chon && (
                  <span className="absolute right-3 top-3 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-accent text-white">
                    <Check aria-hidden strokeWidth={3} className="h-3.5 w-3.5" />
                  </span>
                )}

                <span className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      chon ? 'bg-brand-accent text-white' : 'bg-surface-3 text-brand-border'
                    }`}
                  >
                    <Icon aria-hidden strokeWidth={1.9} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 pr-6 text-[15px] font-bold leading-tight text-brand-dark">
                    {n.ten}
                  </span>
                </span>

                <span className="mt-2 block text-[13px] leading-relaxed text-text-secondary">{n.moTa}</span>

                {/* Thanh trực quan: chi phí ngốn bao nhiêu phần lương */}
                <span className="mt-3 block h-2 overflow-hidden rounded-full bg-surface-3">
                  <span
                    className="block h-full rounded-full bg-brand-border/70"
                    style={{ width: `${tyLeChi}%` }}
                  />
                </span>
                <span className="tkl-so mt-1.5 flex items-baseline justify-between text-xs">
                  <span className="text-text-muted">
                    Lương {dinhDangTien(n.luong)} · chi {dinhDangTien(chi)}
                  </span>
                  <span className={`font-bold ${conLai >= 0 ? 'text-success' : 'text-danger'}`}>
                    {conLai >= 0 ? '+' : ''}
                    {dinhDangTien(conLai)}
                  </span>
                </span>

                {n.soCon > 0 && (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-surface-3 px-2 py-0.5 text-[11px] text-text-muted">
                    <Baby aria-hidden strokeWidth={2} className="h-3 w-3" />
                    Đang nuôi {n.soCon} đứa nhỏ
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* ── Thiết lập ── */}
        <div className="tkl-the mt-6 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ten-nguoi-choi"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-text-muted"
              >
                Tên bạn
              </label>
              <input
                id="ten-nguoi-choi"
                value={ten}
                onChange={e => setTen(e.target.value)}
                placeholder="Gọi bạn là gì?"
                maxLength={24}
                className="tkl-focus min-h-[48px] w-full rounded-xl border border-border bg-surface-2 px-4 text-base focus:border-brand-border focus:outline-none"
              />
            </div>
            <div>
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-text-muted">
                Số người đua cùng
              </span>
              <div className="flex gap-1.5" role="group" aria-label="Số người đua cùng">
                {[0, 1, 2, 3].map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSoDoiThu(n)}
                    aria-pressed={soDoiThu === n}
                    className={`tkl-cham tkl-focus tkl-so min-h-[48px] flex-1 rounded-xl border text-sm font-semibold ${
                      soDoiThu === n
                        ? 'border-brand-accent bg-[#FCEBE4] text-brand-accent'
                        : 'border-border text-text-secondary hover:bg-surface-3'
                    }`}
                  >
                    {n === 0 ? 'Một mình' : n}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Thanh bắt đầu dính đáy, luôn thấy được ── */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-[#FFFDF8]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <span className="hidden min-w-0 flex-1 items-center gap-2 text-sm text-text-secondary sm:flex">
            <Target aria-hidden strokeWidth={2} className="h-4 w-4 shrink-0 text-brand-olive" />
            <span className="truncate">
              {ngheDangChon ? `Đang chọn: ${ngheDangChon.ten}` : 'Chọn một nghề để bắt đầu'}
            </span>
          </span>
          <button
            type="button"
            onClick={() => ngheId && onBatDau(ngheId, ten, soDoiThu)}
            disabled={!ngheId}
            className={`tkl-cham tkl-focus inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold sm:flex-none ${
              ngheId
                ? 'tkl-nhip bg-brand-accent text-white shadow-btn hover:bg-primary-dark'
                : 'cursor-not-allowed bg-surface-3 text-text-muted'
            }`}
          >
            {ngheId ? 'Bắt đầu chơi' : 'Chọn một nghề'}
            {ngheId && <ArrowRight aria-hidden strokeWidth={2.5} className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}
