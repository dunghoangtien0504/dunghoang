'use client'

import {
  Baby,
  Banknote,
  Bike,
  Briefcase,
  Building2,
  CloudLightning,
  Code2,
  GraduationCap,
  HeartHandshake,
  KeyRound,
  PhoneCall,
  ShoppingBag,
  Store,
  TrendingDown,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import type { LoaiO } from '@/lib/game/types'

// ═══════════════════════════════════════════════════════════════════
// Biểu tượng và bảng màu dùng chung cho game.
// Toàn bộ là SVG, không dùng emoji, để hiển thị đồng nhất mọi máy.
// ═══════════════════════════════════════════════════════════════════

export interface SacO {
  Icon: LucideIcon
  nen: string
  vien: string
  muc: string
  nhan: string
}

export const SAC_O: Record<LoaiO, SacO> = {
  'ngay-luong':    { Icon: Banknote,       nen: '#E6F1EA', vien: '#2D7A4F', muc: '#1D5637', nhan: 'Ngày Lương' },
  'co-hoi':        { Icon: KeyRound,       nen: '#FCEBE4', vien: '#C0390E', muc: '#8E2A08', nhan: 'Cơ Hội' },
  'cho-doi':       { Icon: Store,          nen: '#E6EFF6', vien: '#1D6FA4', muc: '#14507A', nhan: 'Chợ Đời' },
  'tieu-vat':      { Icon: ShoppingBag,    nen: '#F6F4DC', vien: '#88860B', muc: '#5F5D08', nhan: 'Tiêu Vặt' },
  'giong-bao':     { Icon: CloudLightning, nen: '#FBE9E9', vien: '#DC2626', muc: '#991B1B', nhan: 'Giông Bão' },
  'nghia-tinh':    { Icon: HeartHandshake, nen: '#EFF2DF', vien: '#88860B', muc: '#5F5D08', nhan: 'Nghĩa Tình' },
  'them-mieng-an': { Icon: Baby,           nen: '#F1ECF7', vien: '#7A3FA0', muc: '#592C76', nhan: 'Thêm Miệng Ăn' },
  'mat-viec':      { Icon: TrendingDown,   nen: '#E8EAE7', vien: '#3D6B4A', muc: '#0D2B1A', nhan: 'Mất Việc' },
}

export const ICON_NGHE: Record<string, LucideIcon> = {
  'cong-nhan': Wrench,
  'van-phong': Briefcase,
  'giao-vien': GraduationCap,
  'tai-xe': Bike,
  'lap-trinh-vien': Code2,
  'nhan-vien-kinh-doanh': PhoneCall,
  'chu-quan-an': UtensilsCrossed,
}

export function iconNghe(ngheId: string): LucideIcon {
  return ICON_NGHE[ngheId] ?? Building2
}

// ─── Xúc xắc 3D ────────────────────────────────────────────────────

const VI_TRI_CHAM: Record<number, [number, number][]> = {
  1: [[2, 2]],
  2: [[1, 1], [3, 3]],
  3: [[1, 1], [2, 2], [3, 3]],
  4: [[1, 1], [1, 3], [3, 1], [3, 3]],
  5: [[1, 1], [1, 3], [2, 2], [3, 1], [3, 3]],
  6: [[1, 1], [1, 3], [2, 1], [2, 3], [3, 1], [3, 3]],
}

/** Sáu mặt của khối, dựng theo lưới xúc xắc chuẩn: hai mặt đối nhau cộng lại bằng 7. */
const MAT_KHOI: { mat: number; xoay: string }[] = [
  { mat: 1, xoay: 'translateZ(var(--nua))' },
  { mat: 6, xoay: 'rotateY(180deg) translateZ(var(--nua))' },
  { mat: 2, xoay: 'rotateY(90deg) translateZ(var(--nua))' },
  { mat: 5, xoay: 'rotateY(-90deg) translateZ(var(--nua))' },
  { mat: 3, xoay: 'rotateX(90deg) translateZ(var(--nua))' },
  { mat: 4, xoay: 'rotateX(-90deg) translateZ(var(--nua))' },
]

/** Góc quay để mặt cần xem hướng thẳng về phía người chơi. */
const GOC_HIEN: Record<number, string> = {
  1: 'rotateX(0deg) rotateY(0deg)',
  2: 'rotateY(-90deg)',
  3: 'rotateX(-90deg)',
  4: 'rotateX(90deg)',
  5: 'rotateY(90deg)',
  6: 'rotateY(-180deg)',
}

function MotMat({ mat }: { mat: number }) {
  const cham = VI_TRI_CHAM[mat]
  return (
    <>
      {cham.map(([r, c], i) => (
        <span key={i} style={{ gridRow: r, gridColumn: c }} className="tkl-cham3d" />
      ))}
    </>
  )
}

/** Một con xúc xắc là khối lập phương thật, đổ xong thì lăn về mặt đã ra. */
export function XucXac({ mat, lac, thuTu = 0 }: { mat: number; lac?: boolean; thuTu?: number }) {
  const so = Math.min(6, Math.max(1, mat))
  // Mỗi lần đổ quay thêm vài vòng cho ra cảm giác lăn, con sau lăn lệch con trước
  const vong = lac ? ` rotateX(${360 * (2 + thuTu)}deg) rotateY(${360 * (2 + thuTu)}deg)` : ''

  return (
    <span
      role="img"
      aria-label={`Xúc xắc mặt ${so}`}
      className="tkl-bong-xx inline-block"
      style={{ ['--cd' as string]: 'clamp(38px, 11vw, 54px)', perspective: '600px' }}
    >
      <span
        className="tkl-cube block"
        style={{
          ['--nua' as string]: 'calc(var(--cd) / 2)',
          transform: `${GOC_HIEN[so]}${vong}`,
        }}
      >
        {MAT_KHOI.map(({ mat: m, xoay }) => (
          <span key={m} className="tkl-mat" style={{ transform: xoay }}>
            <MotMat mat={m} />
          </span>
        ))}
      </span>
    </span>
  )
}

// ─── Quân cờ ───────────────────────────────────────────────────────

export function QuanCo({
  ten,
  mau,
  laMinh,
  co = 'nho',
}: {
  ten: string
  mau: string
  laMinh: boolean
  co?: 'nho' | 'vua'
}) {
  const kichThuoc = co === 'vua' ? 'h-6 w-6 text-[11px]' : 'h-3.5 w-3.5 sm:h-4 sm:w-4 text-[8px]'
  return (
    <span
      title={ten}
      aria-label={ten}
      style={{ backgroundColor: mau }}
      className={`tkl-quan tkl-quan3d inline-flex items-center justify-center font-bold text-white ${kichThuoc} ${
        laMinh ? 'ring-1 ring-white/80' : ''
      }`}
    >
      {co === 'vua' ? ten.charAt(0).toUpperCase() : ''}
    </span>
  )
}
