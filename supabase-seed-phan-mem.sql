-- Phần mềm bán trên /phan-mem. Chạy trong Supabase SQL Editor TRƯỚC khi mở bán:
-- enrollments.course_id trỏ tới course_products, thiếu dòng nào thì khách trả tiền xong không được mở quyền.
-- Chạy lại nhiều lần không sao.

insert into course_products (id, name, price, description, is_active, commission_pct) values
  ('crm-cong-ty',      'CRM Công ty',                   1686868, 'Nhắn tin Zalo và Fanpage, hồ sơ khách, chăm khách, chấm chất lượng chat.', true, 20),
  ('erp-cong-ty',      'ERP Công ty',                   1868686, 'Giao việc, chấm công, kho, tài chính, báo cáo.',                          true, 20),
  ('mini-app-cong-ty', 'Mini App & Trang web bán hàng', 1168686, 'Khách đặt hàng, tích điểm, dùng voucher. Kèm phần quản trị rút gọn.',      true, 20),
  ('combo-phan-mem',   'Trọn bộ CRM + ERP + Mini App',  3868686, 'Cả ba phần mềm, nối dữ liệu với nhau.',                                    true, 20)
on conflict (id) do update
  set name = excluded.name, price = excluded.price, description = excluded.description, is_active = excluded.is_active;

-- Kho tệp KÍN. Không thêm policy nào: chỉ máy chủ (service role) tạo được link tải.
insert into storage.buckets (id, name, public) values ('phan-mem', 'phan-mem', false)
on conflict (id) do update set public = false;

-- Kiểm: phải ra 4 dòng, và public = false
select id, name, price from course_products where id in ('crm-cong-ty','erp-cong-ty','mini-app-cong-ty','combo-phan-mem');
select id, public from storage.buckets where id = 'phan-mem';
