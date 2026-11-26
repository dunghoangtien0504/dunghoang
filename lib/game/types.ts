// ═══════════════════════════════════════════════════════════════════
// THOÁT KIẾP LÀM THUÊ — Kiểu dữ liệu
// Toàn bộ số tiền lưu bằng ĐỒNG (VND). Dùng dinhDangTien() để hiển thị.
// ═══════════════════════════════════════════════════════════════════

/** Nhóm tài sản. Nhóm quyết định thẻ Chợ Đời nào bán được nó. */
export type LoaiTaiSan =
  | 'co-phieu'      // cổ phiếu niêm yết
  | 'quy'           // chứng chỉ quỹ
  | 'vang'          // vàng nhẫn / vàng miếng
  | 'cho-thue'      // bất động sản cho thuê (có dòng tiền)
  | 'dat-nen'       // đất nền (không dòng tiền, ăn chênh lệch)
  | 'kinh-doanh'    // quán, xe, máy móc, góp vốn

/** Một khoản nợ trong bảng tài chính. */
export interface KhoanNo {
  id: string
  ten: string
  duNo: number            // số tiền còn nợ
  traHangThang: number    // trả góp mỗi tháng (tính vào chi phí)
  traTruocHan: boolean    // cho phép người chơi bấm trả hết
  laiSuatThang?: number   // lãi suất tháng, dùng để tính phần gốc khi trả góp tự động
}

/** Một tài sản người chơi đang nắm. */
export interface TaiSan {
  id: string
  ten: string
  loai: LoaiTaiSan
  maThiTruong?: string    // khớp với thẻ Chợ Đời, vd 'HPG', 'VANG'
  soLuong: number         // cổ phiếu: số cp — bất động sản/kinh doanh: 1
  giaMua: number          // giá mỗi đơn vị
  dongTien: number        // dòng tiền thụ động mỗi tháng (tổng cả khoản này)
  noGanLien: number       // dư nợ vay gắn với tài sản, trừ khi bán
}

/** Nghề nghiệp khởi đầu. */
export interface NgheNghiep {
  id: string
  ten: string
  moTa: string
  luong: number                                  // thu nhập chủ động / tháng
  chiPhi: { ten: string; soTien: number }[]      // chi phí cố định / tháng
  no: Omit<KhoanNo, 'id'>[]                      // nợ khởi đầu
  tienMat: number                                // tiền mặt lúc bắt đầu
  soCon: number
  tuoiBanDau: number                             // tuổi lúc vào ván
  tinhTrang: 'doc-than' | 'da-cuoi'              // để cột mốc đời người biết nên rút thẻ nào
}

/** Loại ô trên bàn cờ. */
export type LoaiO =
  | 'ngay-luong'
  | 'co-hoi'
  | 'cho-doi'
  | 'tieu-vat'
  | 'giong-bao'
  | 'nghia-tinh'
  | 'them-mieng-an'
  | 'mat-viec'

export interface O {
  loai: LoaiO
  ten: string
}

// ─── Thẻ bài ───────────────────────────────────────────────────────

/** Thẻ Cơ Hội: một thương vụ có thể mua. */
export interface TheCoHoi {
  id: string
  quyMo: 'nho' | 'lon'
  ten: string
  moTa: string
  loai: LoaiTaiSan
  maThiTruong?: string
  /** Giá mỗi đơn vị. Cổ phiếu thì là giá 1 cp. */
  donGia: number
  /** Số lượng tối thiểu / tối đa được mua. Bất động sản luôn 1/1. */
  soLuongMin: number
  soLuongMax: number
  /** Tiền phải bỏ ra mỗi đơn vị (bằng donGia nếu mua đứt, nhỏ hơn nếu vay). */
  tienBoRa: number
  /** Dư nợ vay gắn theo mỗi đơn vị. */
  vay: number
  /** Dòng tiền ròng mỗi tháng của mỗi đơn vị, đã trừ trả góp khoản vay. */
  dongTien: number
  /** Ghi chú rủi ro hiển thị dưới thẻ. */
  canhBao?: string
}

/** Thẻ Chợ Đời: có người hỏi mua tài sản. */
export interface TheChoDoi {
  id: string
  ten: string
  moTa: string
  /** Nhóm tài sản bị tác động. */
  apDung: LoaiTaiSan[]
  maThiTruong?: string
  /** Giá bán mỗi đơn vị. Nếu không có thì dùng heSoGia nhân giá mua. */
  giaBan?: number
  heSoGia?: number
}

/**
 * Một lựa chọn trong cột mốc đời người. Mọi trường đều là mức thay đổi,
 * cộng dồn vào bảng tài chính hiện tại của người chơi.
 */
export interface LuaChonDoiNguoi {
  nhan: string
  moTa: string
  tienMat?: number            // âm là mất tiền
  luong?: number              // thay đổi lương mỗi tháng
  chiPhi?: { ten: string; soTien: number }[]     // khoản chi mới, số âm là bớt đi
  boChiPhiNha?: boolean       // mua nhà để ở thì thôi trả tiền thuê
  muaBaoHiem?: boolean        // có bảo hiểm thì các cú y tế nhẹ đi một nửa
  themCon?: number
  cuoi?: boolean
  taiSanTang?: {              // được cho, được thừa kế
    ten: string
    loai: LoaiTaiSan
    giaTri: number
    dongTien: number
  }
  ketQua: string              // câu tường thuật sau khi chọn
}

/** Cột mốc đời người, hiện ra theo tuổi chứ không theo xúc xắc. */
export interface TheDoiNguoi {
  id: string
  ten: string
  moTa: string
  tuoiToiThieu: number
  tuoiToiDa?: number
  /** Điều kiện phụ để thẻ được rút. */
  canDaCuoi?: boolean
  canCoCon?: boolean
  canChuaCuoi?: boolean
  luaChon: LuaChonDoiNguoi[]
}

/** Một sản phẩm vay của ngân hàng. */
export interface SanPhamVay {
  id: string
  ten: string
  moTa: string
  laiSuatThang: number        // phần trăm dư nợ phải trả mỗi tháng
  boiSo: number               // hạn mức = boiSo nhân với căn cứ
  canCu: 'luong' | 'thu-nhap-thu-dong' | 'gia-tri-bat-dong-san'
  dieuKien: string            // câu giải thích hiện trên giao diện
  kyHanThang: number          // kỳ hạn vay (tháng), dùng tính phần gốc trong trả góp
}

/** Thẻ Tiêu Vặt / Giông Bão: mất tiền. */
export interface TheChiTien {
  id: string
  ten: string
  moTa: string
  soTien: number
  laYTe?: boolean             // cú liên quan sức khoẻ, có bảo hiểm thì bớt một nửa
  /** true: nếu không đủ tiền mặt thì buộc vay ngân hàng. */
  batBuoc: boolean
}

// ─── Trạng thái ván chơi ───────────────────────────────────────────

export interface NguoiChoi {
  id: string
  ten: string
  mau: string
  laMay: boolean
  ngheId: string
  luong: number
  chiPhiCoDinh: { ten: string; soTien: number }[]
  no: KhoanNo[]
  taiSan: TaiSan[]
  tienMat: number
  soCon: number
  viTri: number
  thangTroiQua: number     // đồng hồ riêng của người này
  luotNghi: number         // số lượt bị mất việc, phải nghỉ
  luotDoiXucXac: number    // số lượt còn được đổ 2 xúc xắc (thẻ Nghĩa Tình)
  daTuDo: boolean
  thangTuDo: number | null // tháng thứ mấy thì đạt tự do

  // ── Đời sống ──
  tuoiBanDau: number
  daCuoi: boolean
  mocDaQua: string[]       // id các cột mốc đời người đã trải qua
  thangMocGanNhat: number  // để hai cột mốc không dồn sát nhau

  coBaoHiem: boolean

  // ── Quan hệ với ngân hàng ──
  diemTinDung: number      // 0..100, trả nợ đúng hạn thì lên, vay nóng thì xuống
}

export type GiaiDoan =
  | 'chon-nghe'
  | 'cho-do-xuc-xac'
  | 'xu-ly-o'
  | 'ket-thuc'

export interface NhatKy {
  id: number
  nguoiChoiId: string
  noiDung: string
  kieu: 'tot' | 'xau' | 'thuong'
}

export interface TrangThaiGame {
  giaiDoan: GiaiDoan
  nguoiChoi: NguoiChoi[]
  luotCua: number          // index trong nguoiChoi
  thang: number            // số tháng đã trôi qua
  soLuot: number
  xucXac: number[] | null
  theDangMo:
    | { kieu: 'co-hoi'; the: TheCoHoi }
    | { kieu: 'cho-doi'; the: TheChoDoi }
    | { kieu: 'chi-tien'; the: TheChiTien; nhan: string }
    | { kieu: 'thong-bao'; tieuDe: string; noiDung: string; kieuMau: 'tot' | 'xau' | 'thuong' }
    | { kieu: 'doi-nguoi'; the: TheDoiNguoi }
    | null
  nhatKy: NhatKy[]
  nextLogId: number
  mocDangCho: string | null   // id cột mốc đời người đang chờ hiện ra
  nguoiThang: string | null
}

/** Bảng tài chính đã tính toán của một người chơi. */
export interface BangTaiChinh {
  luongGross: number       // lương trước khi trừ bảo hiểm và thuế
  baoHiemBatBuoc: number   // BHXH + BHYT + BHTN trừ trên lương
  thueTNCN: number         // thuế thu nhập cá nhân, tính luỹ tiến
  thuNhapChuDong: number   // lương thực nhận, đã trừ bảo hiểm và thuế
  thuNhapThuDong: number
  tongThuNhap: number
  chiPhiSinhHoat: number
  chiPhiCon: number
  chiPhiTraNo: number
  tongChiPhi: number
  dongTienThang: number
  tienDenDich: number      // còn thiếu bao nhiêu thụ động nữa thì tự do
  phanTramTuDo: number     // 0..100
}
