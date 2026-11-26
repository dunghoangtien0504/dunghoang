import type { Metadata } from 'next'
import GameShell from '@/components/game/GameShell'

export const metadata: Metadata = {
  title: 'Thoát Kiếp Làm Thuê — Trò chơi dòng tiền phiên bản Việt Nam',
  description:
    'Chọn một nghề, nhận lương thật, chi phí thật, nợ thật. Xây cho được số tài sản đẻ ra tiền đủ nuôi toàn bộ chi phí của mình. Chơi miễn phí trên điện thoại và máy tính.',
  openGraph: {
    title: 'Thoát Kiếp Làm Thuê — Trò chơi dòng tiền phiên bản Việt Nam',
    description:
      'Bạn mất bao lâu để không còn phải đi làm vì tiền? Chơi thử một ván với mức lương và chi phí thật ở Việt Nam.',
    url: 'https://www.dunghoang.com/thoat-kiep-lam-thue',
    locale: 'vi_VN',
    type: 'website',
  },
}

export default function Page() {
  return <GameShell />
}
