'use client'

import { useState } from 'react'
import { ChevronDown, Coins, PiggyBank, Receipt, TrendingUp, Wallet, type LucideIcon } from 'lucide-react'
import type { NguoiChoi } from '@/lib/game/types'
import { CHI_PHI_MOI_CON, DANH_SACH_NGHE, dinhDangTien } from '@/lib/game/data'
import { soTienTraDuoc, tinhBangTaiChinh } from '@/lib/game/engine'
import { iconNghe } from './bieu-tuong'

export default function BangTaiChinhPanel({
  nguoiChoi,
  choPhepTraNo,
  onTraNo,
}: {
  nguoiChoi: NguoiChoi
  choPhepTraNo: boolean
  onTraNo: (noId: string) => void
}) {
  const p = nguoiChoi
  const b = tinhBangTaiChinh(p)
  const nghe = DANH_SACH_NGHE.find(n => n.id === p.ngheId)
  const IconNghe = iconNghe(p.ngheId)

  return (
    <div className="space-y-2.5">
      {/* ── Ô lớn nhất: còn cách tự do bao xa ── */}
      <section className="tkl-the overflow-hidden">
        <div className="flex items-start justify-between gap-3 px-4 pt-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-text-muted">
              Đường tới tự do
            </p>
            <p className="tkl-so mt-0.5 text-3xl font-bold leading-none text-brand-dark">
              {Math.round(b.phanTramTuDo)}
              <span className="text-lg text-text-muted">%</span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-text-secondary">
            <IconNghe aria-hidden strokeWidth={2} className="h-3.5 w-3.5" />
            {nghe?.ten}
          </span>
        </div>

        <div className="mt-3 px-4">
          <div className="relative h-3 overflow-hidden rounded-full bg-surface-3">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-brand-olive to-success transition-[width] duration-500 ease-out"
              style={{ width: `${Math.min(100, b.phanTramTuDo)}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-text-muted">
            <span className="tkl-so">
              Thụ động{' '}
              <strong className="font-semibold text-success">{dinhDangTien(b.thuNhapThuDong)}</strong>
            </span>
            <span className="tkl-so">
              Chi <strong className="font-semibold text-brand-dark">{dinhDangTien(b.tongChiPhi)}</strong>
            </span>
          </div>
        </div>

        <p className="mt-3 border-t border-border/70 bg-surface-2 px-4 py-2.5 text-[13px] leading-relaxed text-text-secondary">
          {b.tienDenDich > 0 ? (
            <>
              Còn thiếu{' '}
              <strong className="tkl-so font-semibold text-brand-accent">
                {dinhDangTien(b.tienDenDich)}
              </strong>{' '}
              thu nhập thụ động mỗi tháng nữa là bạn thoát.
            </>
          ) : (
            <>Thu nhập thụ động đã phủ hết chi phí. Đi làm bây giờ là do bạn muốn.</>
          )}
        </p>
      </section>

      {/* ── Hai số quan trọng nhất ── */}
      <div className="grid grid-cols-2 gap-2.5">
        <OSo
          Icon={Wallet}
          nhan="Tiền mặt"
          gia={dinhDangTien(p.tienMat)}
          mau={p.tienMat <= 0 ? 'xau' : 'thuong'}
        />
        <OSo
          Icon={TrendingUp}
          nhan="Dòng tiền tháng"
          gia={`${b.dongTienThang >= 0 ? '+' : ''}${dinhDangTien(b.dongTienThang)}`}
          mau={b.dongTienThang >= 0 ? 'tot' : 'xau'}
        />
      </div>

      {/* ── Tài sản ── */}
      <Khoi
        Icon={PiggyBank}
        tieuDe="Tài sản"
        dem={p.taiSan.length}
        tomTat={
          b.thuNhapThuDong > 0 ? `+${dinhDangTien(b.thuNhapThuDong)} mỗi tháng` : 'chưa đẻ ra đồng nào'
        }
        moSan={p.taiSan.length > 0}
      >
        {p.taiSan.length === 0 ? (
          <p className="px-4 py-3 text-[13px] leading-relaxed text-text-muted">
            Chưa có gì. Chừng nào chưa có tài sản đẻ ra tiền thì vẫn còn đi làm thuê.
          </p>
        ) : (
          <ul className="divide-y divide-border/70">
            {p.taiSan.map(t => (
              <li
                key={t.id}
                className="flex items-start justify-between gap-3 px-4 py-2.5 text-[13px]"
              >
                <span className="min-w-0">
                  <span className="block truncate text-brand-dark">{t.ten}</span>
                  <span className="tkl-so text-xs text-text-muted">
                    {t.soLuong > 1 && `${t.soLuong.toLocaleString('vi-VN')} đơn vị`}
                    {t.soLuong > 1 && t.noGanLien > 0 && ' · '}
                    {t.noGanLien > 0 && `còn nợ ${dinhDangTien(t.noGanLien)}`}
                    {t.soLuong === 1 && t.noGanLien === 0 && 'mua đứt'}
                  </span>
                </span>
                <span
                  className={`tkl-so shrink-0 font-semibold ${
                    t.dongTien > 0 ? 'text-success' : 'text-text-muted'
                  }`}
                >
                  {t.dongTien > 0 ? `+${dinhDangTien(t.dongTien)}` : 'chờ bán'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Khoi>

      {/* ── Nợ ── */}
      {p.no.length > 0 && (
        <Khoi
          Icon={Receipt}
          tieuDe="Nợ"
          dem={p.no.length}
          tomTat={`ngốn ${dinhDangTien(b.chiPhiTraNo)} mỗi tháng`}
          moSan
        >
          <ul className="divide-y divide-border/70">
            {p.no.map(n => {
              const tra = soTienTraDuoc(p.tienMat, n.duNo)
              const duTra = tra >= 1_000_000
              const traHet = tra >= n.duNo
              return (
                <li
                  key={n.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-[13px]"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-brand-dark">{n.ten}</span>
                    <span className="tkl-so text-xs text-text-muted">
                      {dinhDangTien(n.duNo)} · trả {dinhDangTien(n.traHangThang)}/tháng
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onTraNo(n.id)}
                    disabled={!choPhepTraNo || !duTra}
                    aria-label={
                      traHet
                        ? `Trả hết khoản ${n.ten}`
                        : `Trả bớt ${dinhDangTien(tra)} cho khoản ${n.ten}`
                    }
                    className="tkl-cham tkl-focus tkl-so min-h-[44px] shrink-0 rounded-xl border border-brand-border px-3 text-xs font-semibold text-brand-border hover:bg-surface-3 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    {traHet ? 'Trả hết' : `Trả bớt ${dinhDangTien(tra)}`}
                  </button>
                </li>
              )
            })}
          </ul>
        </Khoi>
      )}

      {/* ── Thu chi chi tiết ── */}
      <Khoi
        Icon={Coins}
        tieuDe="Thu chi mỗi tháng"
        tomTat={`${dinhDangTien(b.tongThuNhap)} vào · ${dinhDangTien(b.tongChiPhi)} ra`}
      >
        <div className="px-4 py-3">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-text-muted">Vào</p>
          {b.luongGross > 0 && (
            <>
              <Hang nhan="Lương gross" gia={dinhDangTien(b.luongGross)} />
              <Hang nhan="BHXH · BHYT · BHTN (10,5%)" gia={`-${dinhDangTien(b.baoHiemBatBuoc)}`} />
              <Hang nhan="Thuế TNCN" gia={`-${dinhDangTien(b.thueTNCN)}`} />
            </>
          )}
          <Hang nhan="Lương thực nhận" gia={dinhDangTien(b.thuNhapChuDong)} mo={p.luotNghi > 0} tot={b.luongGross > 0} />
          <Hang nhan="Thu nhập thụ động" gia={dinhDangTien(b.thuNhapThuDong)} tot />
          {p.luotNghi > 0 && (
            <p className="mt-1 text-xs text-danger">
              Đang thất nghiệp, còn {p.luotNghi} lượt nữa mới có lương lại. Có trợ cấp BHTN đỡ một phần.
            </p>
          )}

          <p className="mb-1 mt-3 text-[11px] font-bold uppercase tracking-wider text-text-muted">Ra</p>
          {p.chiPhiCoDinh.map(c => (
            <Hang key={c.ten} nhan={c.ten} gia={dinhDangTien(c.soTien)} />
          ))}
          {p.soCon > 0 && (
            <Hang nhan={`Nuôi ${p.soCon} đứa nhỏ`} gia={dinhDangTien(p.soCon * CHI_PHI_MOI_CON)} />
          )}
          {p.no.map(n => (
            <Hang key={n.id} nhan={n.ten} gia={dinhDangTien(n.traHangThang)} />
          ))}
          <div className="mt-2 flex justify-between border-t border-border pt-2 text-[13px] font-semibold">
            <span>Tổng chi</span>
            <span className="tkl-so text-danger">{dinhDangTien(b.tongChiPhi)}</span>
          </div>
        </div>
      </Khoi>
    </div>
  )
}

// ─── Mảnh nhỏ ──────────────────────────────────────────────────────

function OSo({
  Icon,
  nhan,
  gia,
  mau,
}: {
  Icon: LucideIcon
  nhan: string
  gia: string
  mau: 'tot' | 'xau' | 'thuong'
}) {
  const m = mau === 'tot' ? 'text-success' : mau === 'xau' ? 'text-danger' : 'text-brand-dark'
  return (
    <div className="tkl-the p-3">
      <p className="flex items-center gap-1.5 text-[11px] text-text-muted">
        <Icon aria-hidden strokeWidth={2} className="h-3.5 w-3.5" />
        {nhan}
      </p>
      <p className={`tkl-so mt-0.5 text-lg font-bold ${m}`}>{gia}</p>
    </div>
  )
}

function Khoi({
  Icon,
  tieuDe,
  dem,
  tomTat,
  moSan,
  children,
}: {
  Icon: LucideIcon
  tieuDe: string
  dem?: number
  tomTat: string
  moSan?: boolean
  children: React.ReactNode
}) {
  const [mo, setMo] = useState(!!moSan)
  return (
    <section className="tkl-the overflow-hidden">
      <button
        type="button"
        onClick={() => setMo(v => !v)}
        aria-expanded={mo}
        className="tkl-focus flex min-h-[52px] w-full items-center gap-2.5 px-4 py-3 text-left hover:bg-surface-2"
      >
        <Icon aria-hidden strokeWidth={2} className="h-4 w-4 shrink-0 text-brand-border" />
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-bold text-brand-dark">
            {tieuDe}
            {typeof dem === 'number' && dem > 0 && (
              <span className="tkl-so ml-1 font-normal text-text-muted">({dem})</span>
            )}
          </span>
          <span className="tkl-so block truncate text-xs text-text-muted">{tomTat}</span>
        </span>
        <ChevronDown
          aria-hidden
          strokeWidth={2}
          className={`h-4 w-4 shrink-0 text-text-muted transition-transform duration-200 ${
            mo ? 'rotate-180' : ''
          }`}
        />
      </button>
      {mo && <div className="border-t border-border/70">{children}</div>}
    </section>
  )
}

function Hang({ nhan, gia, tot, mo }: { nhan: string; gia: string; tot?: boolean; mo?: boolean }) {
  return (
    <div className={`flex justify-between py-0.5 text-[13px] ${mo ? 'opacity-45 line-through' : ''}`}>
      <span className="min-w-0 truncate pr-2 text-text-secondary">{nhan}</span>
      <span className={`tkl-so shrink-0 ${tot ? 'font-semibold text-success' : 'text-brand-dark'}`}>
        {gia}
      </span>
    </div>
  )
}
