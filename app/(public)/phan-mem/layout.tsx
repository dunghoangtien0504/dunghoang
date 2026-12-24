import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'CRM, ERP, Mini App cho công ty nhỏ | DungHoang.com',
  description: 'Ba phần mềm quản lý cài trên máy của bạn, trả tiền một lần. Mua lẻ từng cái hoặc trọn bộ 3.868.686đ.',
  alternates: { canonical: 'https://www.dunghoang.com/phan-mem' },
  openGraph: {
    title: 'CRM, ERP, Mini App cho công ty nhỏ',
    description: 'Cài trên máy của bạn, trả tiền một lần. Mua lẻ hoặc trọn bộ 3.868.686đ.',
    url: 'https://www.dunghoang.com/phan-mem',
    images: ['https://www.dunghoang.com/phan-mem/erp.jpg'],
  },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
