'use client'

import type { NguoiChoi } from '@/lib/game/types'
import { BAN_CO } from '@/lib/game/data'
import { QuanCo, SAC_O, XucXac } from './bieu-tuong'

// Vòng 20 ô xếp thành viền của lưới 6x6.
// Hàng trên 0-5 · cột phải 6-9 · hàng dưới 10-15 (ngược) · cột trái 16-19 (ngược)
function toaDo(i: number): { row: number; col: number } {
  if (i <= 5) return { row: 1, col: i + 1 }
  if (i <= 9) return { row: i - 4, col: 6 }
  if (i <= 15) return { row: 6, col: 6 - (i - 10) }
  return { row: 6 - (i - 15), col: 1 }
}

export default function BanCo({
  nguoiChoi,
  luotCua,
  xucXac,
  giua,
}: {
  nguoiChoi: NguoiChoi[]
  luotCua: number
  xucXac: number[] | null
  giua: React.ReactNode
}) {
  const oDangDung = nguoiChoi[luotCua]?.viTri

  return (
    <div
      className="tkl-ban3d tkl-giay relative rounded-2xl border border-[#E2DCCC] p-2 shadow-card-lg sm:p-3"
      role="group"
      aria-label="Bàn cờ Thoát Kiếp Làm Thuê"
    >
      <div
        className="tkl-mat-ban grid gap-1 sm:gap-1.5"
        style={{
          gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
          gridTemplateRows: 'repeat(6, minmax(0, 1fr))',
          aspectRatio: '1 / 1',
        }}
      >
        {BAN_CO.map((o, i) => {
          const { row, col } = toaDo(i)
          const sac = SAC_O[o.loai]
          const { Icon } = sac
          const nguoiO = nguoiChoi.filter(p => p.viTri === i)
          const dangDung = oDangDung === i

          return (
            <div
              key={i}
              style={{
                gridRow: row,
                gridColumn: col,
                background: sac.nen,
                color: sac.muc,
                borderColor: dangDung ? sac.vien : '#E2DCCC',
              }}
              className={`tkl-o3d relative flex flex-col items-center justify-center rounded-xl border p-0.5 text-center ${
                dangDung ? 'tkl-o-cao z-10' : ''
              }`}
            >
              {/* Vạch màu ở mép trên, kiểu thẻ bài in */}
              <span
                aria-hidden
                style={{ background: sac.vien }}
                className={`absolute inset-x-0 top-0 h-[3px] ${dangDung ? 'opacity-100' : 'opacity-40'}`}
              />

              <Icon
                aria-hidden
                strokeWidth={1.75}
                className="h-3.5 w-3.5 shrink-0 sm:h-[18px] sm:w-[18px]"
              />
              <span className="mt-0.5 px-0.5 text-[7px] font-semibold leading-tight sm:text-[9px]">
                {o.ten}
              </span>

              {nguoiO.length > 0 && (
                <span className="absolute bottom-0.5 left-1/2 flex -translate-x-1/2 gap-0.5">
                  {nguoiO.map(p => (
                    <QuanCo key={p.id} ten={p.ten} mau={p.mau} laMinh={!p.laMay} />
                  ))}
                </span>
              )}
            </div>
          )
        })}

      </div>

      {/*
        Ô giữa nằm ở một lớp riêng, phẳng, chồng lên bàn cờ.
        Không đặt nó trong lưới đã xoay 3D: ở đó trình duyệt dò điểm chạm theo
        mặt phẳng đã nghiêng, nên mặt bàn sẽ nuốt mất cú bấm vào nút.
      */}
      <div
        aria-hidden={false}
        className="pointer-events-none absolute inset-2 z-20 grid gap-1 sm:inset-3 sm:gap-1.5"
        style={{
          gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
          gridTemplateRows: 'repeat(6, minmax(0, 1fr))',
        }}
      >
        <div
          style={{ gridRow: '2 / 6', gridColumn: '2 / 6' }}
          className="tkl-the pointer-events-auto flex flex-col items-center justify-center gap-2.5 p-3 text-center sm:p-5"
        >
          {xucXac && (
            <div className="flex gap-2" aria-live="polite">
              {xucXac.map((x, idx) => (
                <XucXac key={`${x}-${idx}-${luotCua}`} mat={x} lac thuTu={idx} />
              ))}
            </div>
          )}
          {giua}
        </div>
      </div>
    </div>
  )
}
