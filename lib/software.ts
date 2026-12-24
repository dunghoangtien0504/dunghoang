// Phần mềm bán kèm tệp tải về. Dùng ở trang bán, khu học viên, email và API tải.
// Tệp .zip nằm trong bucket KÍN "phan-mem" trên Supabase Storage.
// KHÔNG đặt .zip vào repo hay public/: repo này công khai.

export const SOFTWARE_BUCKET = 'phan-mem'

export interface Software {
  id:      string
  file:    string
  size:    string
  version: string
  ram:     string
  folders: { dir: string; open: string; first: string }[]
}

const CRM  = { dir: 'CRM-CongTy', open: 'http://127.0.0.1:3100', first: 'Tạo công ty và tài khoản chủ ngay màn đầu tiên. Nối Zalo, Pancake ở Cài đặt → Hướng dẫn kết nối.' }
const ERP  = { dir: 'ERP-CongTy', open: 'http://127.0.0.1:3200', first: 'Nhập mã khởi tạo (dòng SETUP_CODE trong tệp .env) rồi tạo tài khoản quản trị. Sau đó vào Cài đặt điền hồ sơ công ty và sản phẩm.' }

export const SOFTWARE: Record<string, Software> = {
  'crm-cong-ty':      { id: 'crm-cong-ty',      file: 'crm-cong-ty-1.0.0.zip',            size: '5,1 MB', version: '1.0.0', ram: '4 GB RAM, 10 GB ổ đĩa', folders: [CRM] },
  'erp-cong-ty':      { id: 'erp-cong-ty',      file: 'erp-cong-ty-1.0.0.zip',            size: '0,8 MB', version: '1.0.0', ram: '2 GB RAM, 5 GB ổ đĩa',  folders: [ERP] },
  'mini-app-cong-ty': { id: 'mini-app-cong-ty', file: 'mini-app-trang-web-1.0.0.zip',     size: '1,5 MB', version: '1.0.0', ram: '2 GB RAM, 5 GB ổ đĩa',  folders: [{ ...ERP, first: `${ERP.first} Mini App ở /m. Trang web ở /cua-hang sau khi bạn bấm bật.` }] },
  'combo-phan-mem':   { id: 'combo-phan-mem',   file: 'combo-crm-erp-mini-app-1.0.0.zip', size: '6,6 MB', version: '1.0.0', ram: '6 GB RAM, 20 GB ổ đĩa', folders: [{ ...ERP, first: `${ERP.first} Mini App ở /m. Trang web ở /cua-hang sau khi bạn bấm bật.` }, CRM] },
}

export const isSoftware = (id: string | null | undefined): id is string => !!id && Object.prototype.hasOwnProperty.call(SOFTWARE, id)
