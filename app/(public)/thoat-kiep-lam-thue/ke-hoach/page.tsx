import type { Metadata } from 'next'
import KeHoachDongTien from '@/components/game/KeHoachDongTien'

export const metadata: Metadata = {
  title: 'Bảng kế hoạch dòng tiền cá nhân — DungHoang.com',
  description:
    'Điền lương và chi phí thật của bạn để biết thu nhập thụ động đang phủ được bao nhiêu phần chi phí, và còn cần bao nhiêu vốn nữa.',
}

export default function Page() {
  return <KeHoachDongTien />
}
