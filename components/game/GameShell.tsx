'use client'

import { useCallback, useEffect, useState } from 'react'
import { Building2, Cake, Clock, Dice5, Users } from 'lucide-react'
import type { TrangThaiGame } from '@/lib/game/types'
import { SO_LUOT_TOI_DA, dinhDangTien } from '@/lib/game/data'
import {
  banTaiSan,
  chonDoiNguoi,
  doXucXac,
  dongThe,
  ketThucLuot,
  mayXuLyThe,
  moTaThoiGian,
  muaCoHoi,
  khoiTaoGame,
  tinhBangTaiChinh,
  traNo,
  traTheChiTien,
  tuoiCua,
  vayNganHang,
} from '@/lib/game/engine'
import BanCo from './BanCo'
import BangTaiChinhPanel from './BangTaiChinhPanel'
import TheModal from './TheModal'
import NganHang from './NganHang'
import ManHinhChonNghe from './ManHinhChonNghe'
import ManHinhKetQua from './ManHinhKetQua'
import { QuanCo } from './bieu-tuong'
import { trackViewContent } from '@/lib/fbq'

export default function GameShell() {
  const [game, setGame] = useState<TrangThaiGame | null>(null)
  const [tab, setTab] = useState<'tai-chinh' | 'nhat-ky'>('tai-chinh')
  const [moNganHang, setMoNganHang] = useState(false)

  const batDau = useCallback((ngheId: string, ten: string, soDoiThu: number) => {
    setGame(khoiTaoGame(ngheId, ten, soDoiThu))
    setMoNganHang(false)
    trackViewContent('game-thoat-kiep-lam-thue-bat-dau')
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
  }, [])

  // ── Máy tự chơi khi tới lượt nó ──────────────────────────────────
  useEffect(() => {
    if (!game || game.giaiDoan === 'ket-thuc') return
    const p = game.nguoiChoi[game.luotCua]
    if (!p?.laMay) return

    const hen = setTimeout(
      () => {
        setGame(cu => {
          if (!cu) return cu
          const hienTai = cu.nguoiChoi[cu.luotCua]
          if (!hienTai?.laMay || cu.giaiDoan === 'ket-thuc') return cu

          if (cu.giaiDoan === 'cho-do-xuc-xac') return doXucXac(cu)
          if (cu.theDangMo) {
            const tiep = mayXuLyThe(cu)
            return tiep === cu ? dongThe(cu) : tiep
          }
          return ketThucLuot(cu)
        })
      },
      game.theDangMo ? 1200 : 800
    )

    return () => clearTimeout(hen)
  }, [game])

  if (!game) return <ManHinhChonNghe onBatDau={batDau} />
  if (game.giaiDoan === 'ket-thuc') {
    return <ManHinhKetQua state={game} onChoiLai={() => setGame(null)} />
  }

  const nguoiHienTai = game.nguoiChoi[game.luotCua]
  const laLuotToi = !nguoiHienTai.laMay
  const toi = game.nguoiChoi[0]
  const bToi = tinhBangTaiChinh(toi)
  const soVong = Math.floor(game.soLuot / game.nguoiChoi.length)

  return (
    <div className="tkl-giay min-h-dvh pb-28 lg:pb-10">
      <div className="mx-auto max-w-6xl px-3 py-4 sm:px-4 sm:py-6">
        {/* ── Thanh trạng thái ── */}
        <div className="tkl-the flex flex-wrap items-center gap-x-4 gap-y-1.5 px-3.5 py-2.5">
          <span className="text-sm font-bold text-brand-dark">Thoát Kiếp Làm Thuê</span>
          <span className="tkl-so inline-flex items-center gap-1.5 text-[13px] text-text-muted">
            <Cake aria-hidden strokeWidth={2} className="h-3.5 w-3.5" />
            {tuoiCua(toi)} tuổi
          </span>
          <span className="tkl-so inline-flex items-center gap-1.5 text-[13px] text-text-muted">
            <Clock aria-hidden strokeWidth={2} className="h-3.5 w-3.5" />
            {moTaThoiGian(game.thang)}
          </span>
          <span className="tkl-so inline-flex items-center gap-1.5 text-[13px] text-text-muted">
            <Dice5 aria-hidden strokeWidth={2} className="h-3.5 w-3.5" />
            Lượt {soVong + 1}/{SO_LUOT_TOI_DA}
          </span>
          {game.nguoiChoi.length > 1 && (
            <span className="tkl-so hidden items-center gap-1.5 text-[13px] text-text-muted sm:inline-flex">
              <Users aria-hidden strokeWidth={2} className="h-3.5 w-3.5" />
              {game.nguoiChoi.length} người
            </span>
          )}
          <span
            aria-live="polite"
            className={`ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold ${
              laLuotToi ? 'bg-[#FCEBE4] text-brand-accent' : 'bg-surface-3 text-text-secondary'
            }`}
          >
            <QuanCo ten={nguoiHienTai.ten} mau={nguoiHienTai.mau} laMinh={laLuotToi} />
            {laLuotToi ? 'Tới lượt bạn' : `${nguoiHienTai.ten} đang đi`}
          </span>
        </div>

        <div className="mt-3 grid items-start gap-3 lg:grid-cols-[1fr_360px] lg:gap-5">
          {/* ── Cột trái: bàn cờ ── */}
          <div>
            <BanCo
              nguoiChoi={game.nguoiChoi}
              luotCua={game.luotCua}
              xucXac={game.xucXac}
              giua={
                <div className="w-full">
                  {laLuotToi ? (
                    <>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-text-muted">
                        Tiền mặt
                      </p>
                      <p className="tkl-so text-xl font-bold leading-tight text-brand-dark sm:text-3xl">
                        {dinhDangTien(toi.tienMat)}
                      </p>

                      <div className="mt-2.5 px-2 sm:px-6">
                        <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-brand-olive to-success transition-[width] duration-500"
                            style={{ width: `${Math.min(100, bToi.phanTramTuDo)}%` }}
                          />
                        </div>
                        <p className="tkl-so mt-1 text-[10px] text-text-muted sm:text-[11px]">
                          Thụ động {dinhDangTien(bToi.thuNhapThuDong)} trên chi{' '}
                          {dinhDangTien(bToi.tongChiPhi)}
                        </p>
                      </div>

                      {!game.theDangMo && (
                        <div className="mt-3 hidden gap-2 lg:flex">
                          <NutNganHang onClick={() => setMoNganHang(true)} />
                          <div className="flex-1">
                            <NutHanhDong game={game} setGame={setGame} />
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-text-secondary">
                      {nguoiHienTai.ten} đang tính nước đi...
                    </p>
                  )}
                </div>
              }
            />

            <div className="mt-3 hidden lg:block">
              <NhatKyBox game={game} />
            </div>
          </div>

          {/* ── Cột phải: bảng tài chính ── */}
          <div>
            <div className="mb-2.5 flex gap-1.5 lg:hidden" role="tablist" aria-label="Thông tin ván chơi">
              {(['tai-chinh', 'nhat-ky'] as const).map(t => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={`tkl-cham tkl-focus min-h-[44px] flex-1 rounded-xl border text-sm font-semibold ${
                    tab === t
                      ? 'border-brand-accent bg-[#FCEBE4] text-brand-accent'
                      : 'border-border bg-[#FFFDF8] text-text-secondary'
                  }`}
                >
                  {t === 'tai-chinh' ? 'Bảng tài chính' : 'Nhật ký'}
                </button>
              ))}
            </div>

            <div className={tab === 'tai-chinh' ? '' : 'hidden lg:block'}>
              <BangTaiChinhPanel
                nguoiChoi={toi}
                choPhepTraNo={laLuotToi}
                onTraNo={id => setGame(g => (g ? traNo(g, id) : g))}
              />
            </div>

            <div className={`lg:hidden ${tab === 'nhat-ky' ? '' : 'hidden'}`}>
              <NhatKyBox game={game} />
            </div>
          </div>
        </div>
      </div>

      {/* ── Thanh hành động dính đáy trên mobile ── */}
      {laLuotToi && !game.theDangMo && !moNganHang && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-border bg-[#FFFDF8]/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
          <NutNganHang onClick={() => setMoNganHang(true)} />
          <div className="flex-1">
            <NutHanhDong game={game} setGame={setGame} />
          </div>
        </div>
      )}

      {/* ── Thẻ bài ── */}
      {game.theDangMo && laLuotToi && (
        <TheModal
          state={game}
          nguoiChoi={toi}
          onMua={sl => setGame(g => (g ? muaCoHoi(g, sl) : g))}
          onBan={id => setGame(g => (g ? banTaiSan(g, id) : g))}
          onChiTien={dongY => setGame(g => (g ? traTheChiTien(g, dongY) : g))}
          onChonDoiNguoi={i => setGame(g => (g ? chonDoiNguoi(g, i) : g))}
          onDong={() => setGame(g => (g ? dongThe(g) : g))}
        />
      )}

      {/* ── Ngân hàng ── */}
      {moNganHang && laLuotToi && !game.theDangMo && (
        <NganHang
          nguoiChoi={toi}
          onVay={(id, tien) => {
            setGame(g => (g ? vayNganHang(g, id, tien) : g))
            setMoNganHang(false)
          }}
          onDong={() => setMoNganHang(false)}
        />
      )}
    </div>
  )
}

function NutHanhDong({
  game,
  setGame,
}: {
  game: TrangThaiGame
  setGame: React.Dispatch<React.SetStateAction<TrangThaiGame | null>>
}) {
  const toi = game.nguoiChoi[0]

  if (game.giaiDoan === 'cho-do-xuc-xac') {
    return (
      <button
        type="button"
        onClick={() => setGame(g => (g ? doXucXac(g) : g))}
        className="tkl-cham tkl-focus inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-brand-accent px-4 text-base font-semibold text-white shadow-btn hover:bg-primary-dark"
      >
        <Dice5 aria-hidden strokeWidth={2.2} className="h-5 w-5" />
        {toi.luotDoiXucXac > 0 ? 'Đổ hai xúc xắc' : 'Đổ xúc xắc'}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setGame(g => (g ? ketThucLuot(g) : g))}
      className="tkl-cham tkl-focus min-h-[54px] w-full rounded-xl bg-brand-dark px-4 text-base font-semibold text-brand-bg hover:bg-sidebar-active"
    >
      Kết thúc lượt
    </button>
  )
}

function NutNganHang({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Mở ngân hàng để xem hạn mức vay"
      className="tkl-cham tkl-focus inline-flex min-h-[54px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#1D6FA4] px-4 font-semibold text-[#14507A] hover:bg-info-light"
    >
      <Building2 aria-hidden strokeWidth={2} className="h-5 w-5" />
      <span className="hidden sm:inline">Ngân hàng</span>
    </button>
  )
}

function NhatKyBox({ game }: { game: TrangThaiGame }) {
  return (
    <section className="tkl-the overflow-hidden">
      <h3 className="border-b border-border/70 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-text-muted">
        Chuyện đã xảy ra
      </h3>
      <div className="max-h-72 overflow-y-auto px-4 py-3">
        {game.nhatKy.length === 0 ? (
          <p className="text-[13px] text-text-muted">Chưa có gì. Đổ xúc xắc đi rồi tính.</p>
        ) : (
          <ul className="space-y-2">
            {game.nhatKy.map(m => {
              const p = game.nguoiChoi.find(x => x.id === m.nguoiChoiId)
              return (
                <li key={m.id} className="flex gap-2.5 text-[13px] leading-relaxed">
                  <span
                    aria-hidden
                    style={{ background: p?.mau }}
                    className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                  />
                  <span
                    className={
                      m.kieu === 'tot'
                        ? 'text-success'
                        : m.kieu === 'xau'
                          ? 'text-danger'
                          : 'text-text-secondary'
                    }
                  >
                    {m.noiDung}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
