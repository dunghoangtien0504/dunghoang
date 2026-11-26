'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { CircleAlert, Minus, Plus, Route } from 'lucide-react'
import type { NguoiChoi, TrangThaiGame } from '@/lib/game/types'
import { dinhDangTien } from '@/lib/game/data'
import { banDuoc } from '@/lib/game/engine'
import { SAC_O } from './bieu-tuong'

export default function TheModal({
  state,
  nguoiChoi,
  onMua,
  onBan,
  onChiTien,
  onChonDoiNguoi,
  onDong,
}: {
  state: TrangThaiGame
  nguoiChoi: NguoiChoi
  onMua: (soLuong: number) => void
  onBan: (taiSanId: string) => void
  onChiTien: (dongY: boolean) => void
  onChonDoiNguoi: (chiSo: number) => void
  onDong: () => void
}) {
  const the = state.theDangMo
  const [soLuong, setSoLuong] = useState(0)
  const hopRef = useRef<HTMLDivElement>(null)
  const tieuDeId = useId()

  useEffect(() => {
    if (the?.kieu === 'co-hoi') {
      const c = the.the
      const toiDaTheoTien = Math.floor(nguoiChoi.tienMat / c.tienBoRa)
      const boiSo = Math.floor(toiDaTheoTien / c.soLuongMin) * c.soLuongMin
      setSoLuong(Math.max(c.soLuongMin, Math.min(c.soLuongMax, boiSo)))
    }
  }, [the, nguoiChoi.tienMat])

  // Bấm Esc để thoát. Với thẻ bắt buộc thì Esc chính là chấp nhận trả.
  const batBuoc = (the?.kieu === 'chi-tien' && the.the.batBuoc) || the?.kieu === 'doi-nguoi'
  const thoat = useCallback(() => {
    if (the?.kieu === 'doi-nguoi') return   // cột mốc thì buộc phải chọn
    if (batBuoc) onChiTien(true)
    else onDong()
  }, [the, batBuoc, onChiTien, onDong])

  useEffect(() => {
    if (!the) return
    const xuLy = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        thoat()
      }
    }
    document.addEventListener('keydown', xuLy)
    hopRef.current?.querySelector<HTMLElement>('button')?.focus()
    return () => document.removeEventListener('keydown', xuLy)
  }, [the, thoat])

  if (!the) return null

  const sac =
    the.kieu === 'co-hoi'
      ? SAC_O['co-hoi']
      : the.kieu === 'cho-doi'
        ? SAC_O['cho-doi']
        : the.kieu === 'chi-tien'
          ? SAC_O[the.nhan === 'Giông Bão' ? 'giong-bao' : 'tieu-vat']
          : the.kieu === 'doi-nguoi'
            ? SAC_O['them-mieng-an']
            : SAC_O[the.kieuMau === 'tot' ? 'ngay-luong' : the.kieuMau === 'xau' ? 'mat-viec' : 'nghia-tinh']

  const nhan =
    the.kieu === 'co-hoi'
      ? the.the.quyMo === 'lon'
        ? 'Cơ Hội Lớn'
        : 'Cơ Hội Nhỏ'
      : the.kieu === 'cho-doi'
        ? 'Chợ Đời'
        : the.kieu === 'chi-tien'
          ? the.nhan
          : the.kieu === 'doi-nguoi'
            ? 'Đời Người'
            : the.tieuDe

  const Icon = the.kieu === 'doi-nguoi' ? Route : sac.Icon

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-brand-dark/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={e => {
        if (e.target === e.currentTarget && !batBuoc) onDong()
      }}
    >
      <div
        ref={hopRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tieuDeId}
        className="tkl-lat relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-[#FFFDF8] shadow-card-lg tkl-chong-the sm:max-w-lg sm:rounded-2xl"
      >
        {/* Dải màu và nhãn loại thẻ, kiểu đầu thẻ bài in */}
        <div
          style={{ background: sac.nen, borderColor: sac.vien, color: sac.muc }}
          className="flex items-center gap-2.5 border-b-2 px-5 py-3"
        >
          <span
            style={{ background: sac.vien }}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
          >
            <Icon aria-hidden strokeWidth={2} className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em]">{nhan}</span>
          <span aria-hidden className="mx-auto h-1 w-9 rounded-full bg-current opacity-15 sm:hidden" />
        </div>

        {/* ── Thông báo ── */}
        {the.kieu === 'thong-bao' && (
          <div className="p-5 sm:p-6">
            <h3 id={tieuDeId} className="text-xl font-bold text-brand-dark">
              {the.tieuDe}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">{the.noiDung}</p>
            <NutChinh onClick={onDong}>Hiểu rồi</NutChinh>
          </div>
        )}

        {/* ── Cơ Hội ── */}
        {the.kieu === 'co-hoi' &&
          (() => {
            const c = the.the
            const traGop = Math.floor(nguoiChoi.tienMat / c.tienBoRa)
            const toiDa = Math.min(c.soLuongMax, Math.max(c.soLuongMin, Math.floor(traGop / c.soLuongMin) * c.soLuongMin))
            const sl = Math.max(c.soLuongMin, Math.min(c.soLuongMax, soLuong || c.soLuongMin))
            const phaiTra = c.tienBoRa * sl
            const dongTien = c.dongTien * sl
            const duTien = phaiTra <= nguoiChoi.tienMat
            const nhieuDonVi = c.soLuongMax > 1 && toiDa > c.soLuongMin
            const doi = (buoc: number) =>
              setSoLuong(v => Math.max(c.soLuongMin, Math.min(toiDa, (v || c.soLuongMin) + buoc * c.soLuongMin)))

            return (
              <div className="p-5 sm:p-6">
                <h3 id={tieuDeId} className="text-xl font-bold leading-snug text-brand-dark">
                  {c.ten}
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-text-secondary">{c.moTa}</p>

                {nhieuDonVi && (
                  <div className="mt-4 rounded-xl border border-border bg-surface-2 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-text-muted">Số lượng mua</span>
                      <div className="flex items-center gap-2">
                        <NutTron nhan="Bớt" onClick={() => doi(-1)} disabled={sl <= c.soLuongMin}>
                          <Minus aria-hidden strokeWidth={2.5} className="h-4 w-4" />
                        </NutTron>
                        <span className="tkl-so w-16 text-center font-bold text-brand-dark">
                          {sl.toLocaleString('vi-VN')}
                        </span>
                        <NutTron nhan="Thêm" onClick={() => doi(1)} disabled={sl >= toiDa}>
                          <Plus aria-hidden strokeWidth={2.5} className="h-4 w-4" />
                        </NutTron>
                      </div>
                    </div>
                    <input
                      type="range"
                      aria-label="Số lượng mua"
                      min={c.soLuongMin}
                      max={toiDa}
                      step={c.soLuongMin}
                      value={sl}
                      onChange={e => setSoLuong(Number(e.target.value))}
                      className="tkl-focus mt-2.5 w-full accent-brand-accent"
                    />
                  </div>
                )}

                <dl className="mt-4 grid grid-cols-2 gap-2">
                  <OTien nhan="Tiền phải bỏ ra" gia={dinhDangTien(phaiTra)} nhanManh />
                  <OTien
                    nhan="Dòng tiền mỗi tháng"
                    gia={dongTien > 0 ? `+${dinhDangTien(dongTien)}` : 'Không có'}
                    tot={dongTien > 0}
                  />
                  {c.vay > 0 && <OTien nhan="Vay ngân hàng" gia={dinhDangTien(c.vay * sl)} />}
                  <OTien nhan="Tiền mặt đang có" gia={dinhDangTien(nguoiChoi.tienMat)} />
                </dl>

                {c.canhBao && <CanhBao>{c.canhBao}</CanhBao>}

                <div className="mt-5 flex gap-2">
                  <NutPhu onClick={onDong}>Bỏ qua</NutPhu>
                  <button
                    type="button"
                    onClick={() => onMua(sl)}
                    disabled={!duTien}
                    className="tkl-cham tkl-focus tkl-so min-h-[52px] flex-1 rounded-xl bg-brand-accent px-4 font-semibold text-white shadow-btn hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {duTien ? `Mua · ${dinhDangTien(phaiTra)}` : 'Không đủ tiền'}
                  </button>
                </div>
              </div>
            )
          })()}

        {/* ── Chợ Đời ── */}
        {the.kieu === 'cho-doi' &&
          (() => {
            const t = the.the
            const banDuocList = nguoiChoi.taiSan.filter(ts => banDuoc(ts, t))

            return (
              <div className="p-5 sm:p-6">
                <h3 id={tieuDeId} className="text-xl font-bold leading-snug text-brand-dark">
                  {t.ten}
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-text-secondary">{t.moTa}</p>

                {banDuocList.length === 0 ? (
                  <p className="mt-4 rounded-xl bg-surface-3 px-4 py-3 text-sm text-text-muted">
                    Bạn chưa có tài sản nào bán được theo lá này.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {banDuocList.map(ts => {
                      const giaDonVi = t.giaBan ?? ts.giaMua * (t.heSoGia ?? 1)
                      const thuVe = giaDonVi * ts.soLuong - ts.noGanLien
                      const von = ts.giaMua * ts.soLuong - ts.noGanLien
                      const lai = thuVe - von
                      return (
                        <li key={ts.id} className="rounded-xl border border-border bg-white p-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-brand-dark">{ts.ten}</p>
                              <p className="tkl-so mt-0.5 text-xs text-text-muted">
                                Vốn {dinhDangTien(von)}
                                {ts.soLuong > 1 && ` · ${ts.soLuong.toLocaleString('vi-VN')} đơn vị`}
                              </p>
                              <p
                                className={`tkl-so mt-1 text-xs font-semibold ${
                                  lai >= 0 ? 'text-success' : 'text-danger'
                                }`}
                              >
                                {lai >= 0 ? `Lời ${dinhDangTien(lai)}` : `Lỗ ${dinhDangTien(-lai)}`}
                              </p>
                              {ts.dongTien > 0 && (
                                <p className="mt-1 text-xs text-warning">
                                  Bán rồi là mất {dinhDangTien(ts.dongTien)} mỗi tháng
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => onBan(ts.id)}
                              className="tkl-cham tkl-focus tkl-so min-h-[44px] shrink-0 rounded-xl bg-brand-accent px-3 text-xs font-semibold text-white shadow-btn hover:bg-primary-dark"
                            >
                              Bán {dinhDangTien(thuVe)}
                            </button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}

                <NutPhu onClick={onDong} rong>
                  {banDuocList.length === 0 ? 'Đi tiếp' : 'Không bán, giữ lại'}
                </NutPhu>
              </div>
            )
          })()}

        {/* ── Cột mốc đời người ── */}
        {the.kieu === 'doi-nguoi' && (
          <div className="p-5 sm:p-6">
            <h3 id={tieuDeId} className="text-xl font-bold leading-snug text-brand-dark">
              {the.the.ten}
            </h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-text-secondary">{the.the.moTa}</p>

            <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-text-muted">
              Bạn chọn thế nào
            </p>
            <div className="mt-2 space-y-2">
              {the.the.luaChon.map((lc, i) => (
                <button
                  key={lc.nhan}
                  type="button"
                  onClick={() => onChonDoiNguoi(i)}
                  className="tkl-cham tkl-focus block w-full rounded-xl border border-border bg-white p-3.5 text-left hover:border-brand-accent hover:bg-[#FCEBE4]"
                >
                  <span className="block text-[15px] font-semibold text-brand-dark">{lc.nhan}</span>
                  <span className="tkl-so mt-0.5 block text-[13px] leading-relaxed text-text-secondary">
                    {lc.moTa}
                  </span>
                </button>
              ))}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-text-muted">
              Chuyện này tới theo tuổi chứ không theo xúc xắc, và không bỏ qua được. Ngoài đời cũng vậy.
            </p>
          </div>
        )}

        {/* ── Tiêu Vặt / Giông Bão ── */}
        {the.kieu === 'chi-tien' && (
          <div className="p-5 sm:p-6">
            <h3 id={tieuDeId} className="text-xl font-bold leading-snug text-brand-dark">
              {the.the.ten}
            </h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-text-secondary">{the.the.moTa}</p>

            <p className="tkl-so mt-4 text-3xl font-bold text-danger">
              -{dinhDangTien(the.the.soTien)}
            </p>
            <p className="tkl-so mt-1 text-xs text-text-muted">
              Tiền mặt đang có {dinhDangTien(nguoiChoi.tienMat)}
            </p>
            {the.the.soTien > nguoiChoi.tienMat && (
              <CanhBao>Không đủ tiền mặt, phần thiếu sẽ phải vay nóng và gánh lãi mỗi tháng.</CanhBao>
            )}

            {the.the.batBuoc ? (
              <NutChinh onClick={() => onChiTien(true)}>Đành chịu, trả thôi</NutChinh>
            ) : (
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => onChiTien(false)}
                  className="tkl-cham tkl-focus min-h-[52px] flex-1 rounded-xl border-2 border-success px-4 font-semibold text-success hover:bg-success-light"
                >
                  Nhịn, không mua
                </button>
                <NutPhu onClick={() => onChiTien(true)}>Mua cho sướng</NutPhu>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Mảnh nhỏ ──────────────────────────────────────────────────────

function NutChinh({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="tkl-cham tkl-focus mt-5 min-h-[52px] w-full rounded-xl bg-brand-accent px-4 font-semibold text-white shadow-btn hover:bg-primary-dark"
    >
      {children}
    </button>
  )
}

function NutPhu({
  onClick,
  rong,
  children,
}: {
  onClick: () => void
  rong?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tkl-cham tkl-focus min-h-[52px] rounded-xl border border-border px-4 font-semibold text-text-secondary hover:bg-surface-3 ${
        rong ? 'mt-5 w-full' : 'flex-1'
      }`}
    >
      {children}
    </button>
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

function OTien({
  nhan,
  gia,
  nhanManh,
  tot,
}: {
  nhan: string
  gia: string
  nhanManh?: boolean
  tot?: boolean
}) {
  return (
    <div className="rounded-xl border border-border bg-surface-2 px-3 py-2">
      <dt className="text-[11px] text-text-muted">{nhan}</dt>
      <dd
        className={`tkl-so font-semibold ${
          tot ? 'text-success' : nhanManh ? 'text-brand-accent' : 'text-brand-dark'
        }`}
      >
        {gia}
      </dd>
    </div>
  )
}

function CanhBao({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 flex gap-2 rounded-xl border border-warning/25 bg-warning-light px-3 py-2 text-[13px] leading-relaxed text-[#5F5D08]">
      <CircleAlert aria-hidden strokeWidth={2} className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </p>
  )
}
