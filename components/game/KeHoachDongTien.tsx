'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Printer, Target, TrendingUp, Wallet } from 'lucide-react'
import { dinhDangTien } from '@/lib/game/data'
import { moTaThoiGian } from '@/lib/game/engine'

const KHOA_LUU = 'ke-hoach-dong-tien-v1'

const MUC_THU = [
  { key: 'luong', ten: 'Lương và thu nhập từ công việc', goiY: 'Tiền bạn nhận về hàng tháng, sau thuế và bảo hiểm' },
  { key: 'thuDong', ten: 'Thu nhập thụ động đang có', goiY: 'Tiền thuê nhà, cổ tức, lãi góp vốn — khoản vào túi kể cả khi bạn nghỉ' },
] as const

const MUC_CHI = [
  { key: 'anUong', ten: 'Ăn uống', goiY: 'Cả đi chợ lẫn ăn ngoài, cà phê' },
  { key: 'nhaO', ten: 'Nhà ở', goiY: 'Tiền thuê hoặc tiền nhà, điện nước, internet' },
  { key: 'diLai', ten: 'Đi lại', goiY: 'Xăng, gửi xe, bảo dưỡng, xe công nghệ' },
  { key: 'conCai', ten: 'Con cái', goiY: 'Học phí, sữa, quần áo, học thêm' },
  { key: 'giaDinh', ten: 'Biếu ba mẹ và hiếu hỉ', goiY: 'Khoản tháng nào cũng có mà ít ai ghi ra' },
  { key: 'khac', ten: 'Chi khác', goiY: 'Mua sắm, giải trí, bảo hiểm, khoản lặt vặt' },
  { key: 'traNo', ten: 'Trả góp và trả nợ', goiY: 'Xe, nhà, thẻ tín dụng, vay tiêu dùng' },
] as const

type Khoa = (typeof MUC_THU)[number]['key'] | (typeof MUC_CHI)[number]['key'] | 'tietKiem'

const MAC_DINH: Record<Khoa, number> = {
  luong: 0, thuDong: 0,
  anUong: 0, nhaO: 0, diLai: 0, conCai: 0, giaDinh: 0, khac: 0, traNo: 0,
  tietKiem: 0,
}

export default function KeHoachDongTien() {
  const [so, setSo] = useState<Record<Khoa, number>>(MAC_DINH)
  const [tySuat, setTySuat] = useState(2.5)
  const [daTai, setDaTai] = useState(false)

  useEffect(() => {
    try {
      const luu = localStorage.getItem(KHOA_LUU)
      if (luu) {
        const d = JSON.parse(luu)
        if (d.so) setSo({ ...MAC_DINH, ...d.so })
        if (typeof d.tySuat === 'number') setTySuat(d.tySuat)
      }
    } catch {}
    setDaTai(true)
  }, [])

  useEffect(() => {
    if (!daTai) return
    try {
      localStorage.setItem(KHOA_LUU, JSON.stringify({ so, tySuat }))
    } catch {}
  }, [so, tySuat, daTai])

  const kq = useMemo(() => {
    const tongChi = MUC_CHI.reduce((t, m) => t + (so[m.key] || 0), 0)
    const tongThu = (so.luong || 0) + (so.thuDong || 0)
    const dongTien = tongThu - tongChi
    const phanTram = tongChi === 0 ? 0 : Math.min(100, ((so.thuDong || 0) / tongChi) * 100)
    const conThieu = Math.max(0, tongChi - (so.thuDong || 0))
    const vonCan = tySuat > 0 ? (conThieu / (tySuat / 100)) : 0
    const vonConPhaiGom = Math.max(0, vonCan - (so.tietKiem || 0))
    const soThang = dongTien > 0 ? Math.ceil(vonConPhaiGom / dongTien) : null
    return { tongChi, tongThu, dongTien, phanTram, conThieu, vonCan, vonConPhaiGom, soThang }
  }, [so, tySuat])

  const dat = (k: Khoa, v: string) =>
    setSo(s => ({ ...s, [k]: Math.max(0, Math.round(Number(v.replace(/\D/g, '')) || 0)) }))

  return (
    <div className="tkl-giay min-h-dvh">
     <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-olive">
        <Target aria-hidden strokeWidth={2.2} className="h-3.5 w-3.5" />
        Đi kèm game Thoát Kiếp Làm Thuê
      </p>
      <h1 className="mt-2.5 text-[2rem] font-bold leading-[1.1] text-brand-dark sm:text-4xl">
        Bảng kế hoạch dòng tiền của bạn
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
        Điền số thật vào, nhập theo đơn vị đồng. Không có gì được gửi đi đâu cả, số liệu chỉ nằm
        trong trình duyệt của bạn. Điền xong bạn sẽ biết mình đang đứng ở đâu và còn cách đích bao xa.
      </p>

      {/* Thu nhập */}
      <Khoi tieuDe="Mỗi tháng có bao nhiêu vào">
        {MUC_THU.map(m => (
          <ODienSo key={m.key} ten={m.ten} goiY={m.goiY} giaTri={so[m.key]} onDoi={v => dat(m.key, v)} />
        ))}
      </Khoi>

      {/* Chi phí */}
      <Khoi tieuDe="Mỗi tháng có bao nhiêu ra">
        {MUC_CHI.map(m => (
          <ODienSo key={m.key} ten={m.ten} goiY={m.goiY} giaTri={so[m.key]} onDoi={v => dat(m.key, v)} />
        ))}
      </Khoi>

      {/* Vốn */}
      <Khoi tieuDe="Đang có sẵn bao nhiêu vốn">
        <ODienSo
          ten="Tiền mặt và tiết kiệm"
          goiY="Khoản bạn có thể dùng để mua tài sản, không tính tiền phòng thân"
          giaTri={so.tietKiem}
          onDoi={v => dat('tietKiem', v)}
        />
        <div className="py-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-dark">
              <Wallet aria-hidden strokeWidth={2} className="h-3.5 w-3.5 text-brand-border" />
              Tỷ suất dòng tiền bạn kỳ vọng
            </span>
            <span className="tkl-so font-bold text-brand-accent">{tySuat.toFixed(1)}% / tháng</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={5}
            step={0.1}
            value={tySuat}
            onChange={e => setTySuat(Number(e.target.value))}
            className="tkl-focus mt-2 w-full accent-brand-accent"
          />
          <p className="text-xs text-text-muted mt-1 leading-relaxed">
            Cứ 100 triệu bỏ vào một tài sản thì mỗi tháng nó trả về bao nhiêu. Gửi tiết kiệm khoảng 0,4%.
            Phòng trọ cho thuê ở tỉnh thường 1 đến 1,5% trên tổng giá, cao hơn nếu có vay.
            Kinh doanh nhỏ có thể 2 đến 3% nhưng rủi ro cao hơn hẳn. Đừng chọn con số đẹp, chọn con số bạn tin.
          </p>
        </div>
      </Khoi>

      {/* Kết quả */}
      <div className="tkl-the mt-6 border-2 border-brand-border/25 p-5 sm:p-7">
        <div className="flex items-baseline justify-between">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold text-brand-dark">
            <TrendingUp aria-hidden strokeWidth={2.2} className="h-4 w-4 text-brand-olive" />
            Bạn đang ở đâu
          </h2>
          <span className="tkl-so text-2xl font-bold text-brand-accent">
            {Math.round(kq.phanTram)}%
          </span>
        </div>
        <div className="mt-2 h-3 rounded-full bg-surface-3 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-olive to-success transition-all duration-500"
            style={{ width: `${kq.phanTram}%` }}
          />
        </div>

        <dl className="mt-5 grid sm:grid-cols-2 gap-2">
          <KetQuaO nhan="Tổng chi mỗi tháng" gia={dinhDangTien(kq.tongChi)} />
          <KetQuaO
            nhan="Dòng tiền mỗi tháng"
            gia={`${kq.dongTien >= 0 ? '+' : ''}${dinhDangTien(kq.dongTien)}`}
            mau={kq.dongTien >= 0 ? 'tot' : 'xau'}
          />
          <KetQuaO nhan="Thụ động còn thiếu mỗi tháng" gia={dinhDangTien(kq.conThieu)} mau="nhan" />
          <KetQuaO nhan="Vốn cần có để bù chỗ thiếu" gia={dinhDangTien(kq.vonCan)} mau="nhan" />
        </dl>

        <div className="mt-5 rounded-xl border border-border bg-surface-2 p-4">
          {kq.tongChi === 0 ? (
            <p className="text-[15px] text-text-secondary">
              Điền chi phí vào để xem con số của bạn.
            </p>
          ) : kq.conThieu === 0 ? (
            <p className="text-[15px] leading-relaxed text-success font-semibold">
              Thu nhập thụ động của bạn đã phủ hết chi phí. Nói cách khác, bạn đi làm là vì muốn,
              không phải vì bắt buộc. Rất ít người tới được đây.
            </p>
          ) : kq.dongTien <= 0 ? (
            <p className="text-[15px] leading-relaxed text-danger">
              Dòng tiền tháng của bạn đang âm hoặc bằng không. Chừng nào chưa sửa được chỗ này thì
              chưa có gì để tích luỹ cả. Việc cần làm trước không phải là tìm kênh đầu tư,
              mà là kéo giãn khoảng cách giữa thu và chi.
            </p>
          ) : (
            <p className="text-[15px] leading-relaxed text-text-secondary">
              Với dòng tiền <strong className="font-mono text-brand-dark">{dinhDangTien(kq.dongTien)}</strong> mỗi tháng,
              bạn cần khoảng <strong className="font-mono text-brand-accent">{moTaThoiGian(kq.soThang ?? 0)}</strong> nữa
              để gom đủ <strong className="font-mono text-brand-dark">{dinhDangTien(kq.vonConPhaiGom)}</strong> còn thiếu.
              Con số này giả định bạn không đầu tư gì thêm, chỉ để dành. Mỗi tài sản bạn mua sớm
              sẽ tự rút ngắn quãng đường này lại.
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => window.print()}
          className="tkl-cham tkl-focus inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-[#FFFDF8] font-semibold text-text-secondary hover:bg-surface-3"
        >
          <Printer aria-hidden strokeWidth={2} className="h-4 w-4" />
          In hoặc lưu thành PDF
        </button>
        <Link
          href="/thoat-kiep-lam-thue"
          className="tkl-cham tkl-focus inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-[#FFFDF8] font-semibold text-text-secondary hover:bg-surface-3"
        >
          <ArrowLeft aria-hidden strokeWidth={2} className="h-4 w-4" />
          Chơi lại game
        </Link>
      </div>
     </div>
    </div>
  )
}

function Khoi({ tieuDe, children }: { tieuDe: string; children: React.ReactNode }) {
  return (
    <section className="tkl-the mt-4 overflow-hidden">
      <h2 className="border-b border-border/70 bg-surface-2 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-text-muted">
        {tieuDe}
      </h2>
      <div className="divide-y divide-border/70 px-4">{children}</div>
    </section>
  )
}

function ODienSo({
  ten,
  goiY,
  giaTri,
  onDoi,
}: {
  ten: string
  goiY: string
  giaTri: number
  onDoi: (v: string) => void
}) {
  return (
    <div className="py-3 flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-brand-dark">{ten}</p>
        <p className="text-xs text-text-muted leading-relaxed mt-0.5">{goiY}</p>
      </div>
      <div className="shrink-0 w-32 sm:w-40">
        <input
          inputMode="numeric"
          value={giaTri ? giaTri.toLocaleString('vi-VN') : ''}
          onChange={e => onDoi(e.target.value)}
          placeholder="0"
          className="tkl-so tkl-focus min-h-[44px] w-full rounded-xl border border-border bg-surface-2 px-3 text-right text-base focus:border-brand-border focus:outline-none"
        />
        <p className="text-[10px] text-text-muted text-right mt-0.5">đồng</p>
      </div>
    </div>
  )
}

function KetQuaO({ nhan, gia, mau }: { nhan: string; gia: string; mau?: 'tot' | 'xau' | 'nhan' }) {
  const m =
    mau === 'tot' ? 'text-success' : mau === 'xau' ? 'text-danger' : mau === 'nhan' ? 'text-brand-accent' : 'text-brand-dark'
  return (
    <div className="rounded-xl border border-border bg-surface-2 px-3 py-2.5">
      <dt className="text-[11px] text-text-muted">{nhan}</dt>
      <dd className={`tkl-so font-bold ${m}`}>{gia}</dd>
    </div>
  )
}
