'use client'

import { useEffect, useRef, useState } from 'react'
import { Building2, CircleAlert, Minus, Plus, ShieldCheck, X } from 'lucide-react'
import type { NguoiChoi } from '@/lib/game/types'
import { dinhDangTien } from '@/lib/game/data'
import { BUOC_VAY, DIEM_TIN_DUNG_TOI_THIEU, TY_LE_TRA_NO_TOI_DA } from '@/lib/game/doi-song'
import { duDiaTraNo, tatCaHanMuc, tinhBangTaiChinh } from '@/lib/game/engine'

export default function NganHang({
  nguoiChoi,
  onVay,
  onDong,
}: {
  nguoiChoi: NguoiChoi
  onVay: (sanPhamId: string, soTien: number) => void
  onDong: () => void
}) {
  const b = tinhBangTaiChinh(nguoiChoi)
  const hanMuc = tatCaHanMuc(nguoiChoi)
  const duDia = duDiaTraNo(nguoiChoi)

  const [dangChon, setDangChon] = useState<string | null>(null)
  const [soTien, setSoTien] = useState(0)
  const hopRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const xuLy = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onDong()
      }
    }
    document.addEventListener('keydown', xuLy)
    hopRef.current?.querySelector<HTMLElement>('button')?.focus()
    return () => document.removeEventListener('keydown', xuLy)
  }, [onDong])

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-brand-dark/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onDong()
      }}
    >
      <div
        ref={hopRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tieu-de-ngan-hang"
        className="tkl-lat tkl-chong-the relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-[#FFFDF8] shadow-card-lg sm:max-w-lg sm:rounded-2xl"
      >
        {/* Đầu thẻ */}
        <div className="flex items-center gap-2.5 border-b-2 border-[#1D6FA4] bg-[#E6EFF6] px-5 py-3 text-[#14507A]">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1D6FA4] text-white">
            <Building2 aria-hidden strokeWidth={2} className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em]">Ngân hàng</span>
          <button
            type="button"
            onClick={onDong}
            aria-label="Đóng ngân hàng"
            className="tkl-focus -my-2 ml-auto inline-flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/70"
          >
            <X aria-hidden strokeWidth={2.4} className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <h3 id="tieu-de-ngan-hang" className="text-xl font-bold text-brand-dark">
            Hồ sơ vay của bạn
          </h3>

          {/* Ngân hàng nhìn gì ở bạn */}
          <dl className="mt-3 grid grid-cols-2 gap-2">
            <OSo nhan="Điểm tín dụng" gia={String(nguoiChoi.diemTinDung)} canhBao={nguoiChoi.diemTinDung < DIEM_TIN_DUNG_TOI_THIEU} />
            <OSo nhan="Đang trả nợ mỗi tháng" gia={dinhDangTien(b.chiPhiTraNo)} />
            <OSo nhan="Tổng thu nhập" gia={dinhDangTien(b.tongThuNhap)} />
            <OSo nhan="Dư địa trả nợ còn lại" gia={dinhDangTien(duDia)} tot={duDia > 0} />
          </dl>

          <p className="mt-3 flex gap-2 rounded-xl border border-info/25 bg-info-light px-3 py-2 text-[13px] leading-relaxed text-[#14507A]">
            <ShieldCheck aria-hidden strokeWidth={2} className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Ngân hàng chỉ cho vay tới mức tổng tiền trả nợ hàng tháng bằng{' '}
              {Math.round(TY_LE_TRA_NO_TOI_DA * 100)}% tổng thu nhập. Càng có nhiều thu nhập thụ động
              thì hạn mức càng rộng, chứ không phải càng nợ nhiều thì càng vay được nhiều.
            </span>
          </p>

          {/* Ba sản phẩm */}
          <div className="mt-4 space-y-2.5">
            {hanMuc.map(hm => {
              const sp = hm.sanPham
              const mo = dangChon === sp.id
              const vay = Math.max(BUOC_VAY, Math.min(hm.vayDuoc, soTien || hm.vayDuoc))
              const traThang = Math.round(vay * sp.laiSuatThang)
              const bang = !!hm.lyDoTuChoi

              return (
                <div
                  key={sp.id}
                  className={`rounded-xl border p-3.5 ${
                    bang ? 'border-border bg-surface-2' : 'border-border bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-brand-dark">{sp.ten}</p>
                      <p className="tkl-so mt-0.5 text-xs text-text-muted">
                        Lãi {(sp.laiSuatThang * 100).toFixed(2).replace('.', ',')}% mỗi tháng ·{' '}
                        {sp.dieuKien}
                      </p>
                    </div>
                    <p
                      className={`tkl-so shrink-0 text-right text-sm font-bold ${
                        bang ? 'text-text-muted' : 'text-success'
                      }`}
                    >
                      {bang ? 'Không duyệt' : dinhDangTien(hm.vayDuoc)}
                    </p>
                  </div>

                  <p className="mt-1.5 text-[13px] leading-relaxed text-text-secondary">{sp.moTa}</p>

                  {bang ? (
                    <p className="mt-2 flex gap-2 rounded-lg border border-warning/25 bg-warning-light px-2.5 py-2 text-[13px] leading-relaxed text-[#5F5D08]">
                      <CircleAlert aria-hidden strokeWidth={2} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{hm.lyDoTuChoi}</span>
                    </p>
                  ) : !mo ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDangChon(sp.id)
                        setSoTien(hm.vayDuoc)
                      }}
                      className="tkl-cham tkl-focus mt-3 min-h-[44px] w-full rounded-xl border border-brand-border font-semibold text-brand-border hover:bg-surface-3"
                    >
                      Xem và vay
                    </button>
                  ) : (
                    <div className="mt-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-text-muted">Số tiền vay</span>
                        <div className="flex items-center gap-2">
                          <NutTron
                            nhan="Bớt"
                            onClick={() => setSoTien(v => Math.max(BUOC_VAY, v - BUOC_VAY))}
                            disabled={vay <= BUOC_VAY}
                          >
                            <Minus aria-hidden strokeWidth={2.5} className="h-4 w-4" />
                          </NutTron>
                          <span className="tkl-so w-20 text-center font-bold text-brand-dark">
                            {dinhDangTien(vay)}
                          </span>
                          <NutTron
                            nhan="Thêm"
                            onClick={() => setSoTien(v => Math.min(hm.vayDuoc, v + BUOC_VAY))}
                            disabled={vay >= hm.vayDuoc}
                          >
                            <Plus aria-hidden strokeWidth={2.5} className="h-4 w-4" />
                          </NutTron>
                        </div>
                      </div>
                      <input
                        type="range"
                        aria-label={`Số tiền vay ${sp.ten}`}
                        min={BUOC_VAY}
                        max={hm.vayDuoc}
                        step={BUOC_VAY}
                        value={vay}
                        onChange={e => setSoTien(Number(e.target.value))}
                        className="tkl-focus mt-2.5 w-full accent-brand-accent"
                      />

                      <p className="tkl-so mt-2 rounded-lg bg-surface-2 px-3 py-2 text-[13px] leading-relaxed text-text-secondary">
                        Nhận ngay <strong className="text-brand-dark">{dinhDangTien(vay)}</strong>, đổi
                        lại chi phí mỗi tháng dày thêm{' '}
                        <strong className="text-danger">{dinhDangTien(traThang)}</strong>. Đích tự do
                        của bạn cũng lùi ra đúng chừng đó.
                      </p>

                      <div className="mt-2.5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setDangChon(null)}
                          className="tkl-cham tkl-focus min-h-[48px] flex-1 rounded-xl border border-border font-semibold text-text-secondary hover:bg-surface-3"
                        >
                          Thôi
                        </button>
                        <button
                          type="button"
                          onClick={() => onVay(sp.id, vay)}
                          className="tkl-cham tkl-focus tkl-so min-h-[48px] flex-1 rounded-xl bg-brand-accent font-semibold text-white shadow-btn hover:bg-primary-dark"
                        >
                          Vay {dinhDangTien(vay)}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <button
            type="button"
            onClick={onDong}
            className="tkl-cham tkl-focus mt-4 min-h-[52px] w-full rounded-xl border border-border font-semibold text-text-secondary hover:bg-surface-3"
          >
            Ra về, không vay gì
          </button>
        </div>
      </div>
    </div>
  )
}

function OSo({
  nhan,
  gia,
  tot,
  canhBao,
}: {
  nhan: string
  gia: string
  tot?: boolean
  canhBao?: boolean
}) {
  return (
    <div className="rounded-xl border border-border bg-surface-2 px-3 py-2">
      <dt className="text-[11px] text-text-muted">{nhan}</dt>
      <dd
        className={`tkl-so font-bold ${
          canhBao ? 'text-danger' : tot ? 'text-success' : 'text-brand-dark'
        }`}
      >
        {gia}
      </dd>
    </div>
  )
}

function NutTron({
  nhan,
  onClick,
  disabled,
  children,
}: {
  nhan: string
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={nhan}
      onClick={onClick}
      disabled={disabled}
      className="tkl-cham tkl-focus inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-white text-brand-dark hover:bg-surface-3 disabled:cursor-not-allowed disabled:opacity-35"
    >
      {children}
    </button>
  )
}
