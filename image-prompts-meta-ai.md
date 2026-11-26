# Thiết Kế Prompt Tạo Ảnh Quảng Cáo Meta AI 24/7

Tài liệu này cung cấp các prompt tiếng Anh tối ưu hóa cho hai công cụ tạo ảnh AI phổ biến nhất hiện nay: **Midjourney** và **DALL-E 3**. 

Các prompt được thiết kế bám sát thông điệp quảng cáo: **Tự động hóa, chốt đơn lúc nửa đêm và sự thảnh thơi của chủ shop**.

---

## 📸 Concept 1: Chốt Đơn Ban Đêm (Chủ Shop Ngủ Ngon - AI Trực Page)
*Mô tả: Một chiếc điện thoại sáng màn hình hiển thị tin nhắn chốt đơn tự động lúc 2 giờ sáng, đặt cạnh chiếc đồng hồ báo thức trong không gian ngủ ấm áp.*

### 1. Midjourney Prompt (V6.0)
```text
A photorealistic close-up shot of a modern smartphone lying on a wooden nightstand, at night, soft warm cozy lighting from a bedside lamp in the background. The phone screen is glowing, displaying a Facebook Messenger chat interface with active message bubbles and heart reactions, showcasing automated customer service. Beside the phone, a small digital clock displays 02:15 AM. Extremely detailed, cinematic lighting, shallow depth of field, 8k resolution, shot on 85mm lens, f/1.8 --ar 16:9 --style raw --v 6.0
```

* **Giải thích tham số**:
  * `--ar 16:9`: Tỷ lệ khung hình rộng (phù hợp cho ảnh bìa, ảnh quảng cáo ngang).
  * `--style raw`: Giúp ảnh chân thực, ít mang tính nghệ thuật vẽ quá đà.
  * `--v 6.0`: Sử dụng phiên bản Midjourney mới nhất cho độ chi tiết cao.

### 2. DALL-E 3 Prompt (ChatGPT Plus)
```text
A photorealistic close-up shot of a modern smartphone resting on a wooden nightstand in a cozy, dimly lit bedroom at night. In the background, a bedside lamp casts a warm, soft orange glow with a beautiful bokeh effect. The smartphone screen is active and bright, clearly showing a Facebook Messenger chat window. In the chat, a customer asks, "Is size M still available?" at 2:15 AM, and an instant automated friendly reply with a heart emoji is visible. Next to the phone, a small digital clock displays the time "02:15 AM". The shot has a shallow depth of field, with sharp focus on the phone screen and a warm, peaceful vibe.
```

---

## 🎨 Concept 2: Trực Quan Hóa AI (Hologram Kết Nối Chat - Vibe Công Nghệ)
*Mô tả: Hình ảnh minh họa 3D kết hợp công nghệ hiện đại, thể hiện bộ não AI đang tự động xử lý hàng loạt tin nhắn Messenger.*

### 1. Midjourney Prompt (V6.0)
```text
A modern 3D illustration of a sleek tablet displaying a customer service dashboard, glowing holographic lines and digital nodes connecting the chat bubbles to a friendly AI brain icon, clean modern home office background, soft neon blue and purple ambient lighting, minimalist, clean details, high-end tech startup aesthetic --ar 16:9 --stylize 250
```

* **Giải thích tham số**:
  * `--stylize 250`: Tăng mức độ sáng tạo và nghệ thuật của hình ảnh để trông bóng bẩy hơn.

### 2. DALL-E 3 Prompt (ChatGPT Plus)
```text
A modern 3D illustration of a sleek tablet showing an active customer service dashboard. On the screen, a live Messenger chat has green checkmarks indicating automated success. Glowing holographic lines connect the chat bubbles to a friendly, glowing AI brain icon floating above the tablet. The background is a clean, minimalist home office in soft blue and purple lighting, representing a smooth, automated workflow. High-tech, futuristic but friendly solopreneur vibe.
```

---

## 💡 Hướng Dẫn Tinh Chỉnh & Khắc Phục Lỗi

* **Lỗi méo chữ trên màn hình**: AI vẽ chữ (text) thường bị sai chính tả.
  * *Mẹo Midjourney*: Thêm tham số `--no text, typography` nếu bạn muốn màn hình chỉ hiển thị các bong bóng chat trừu tượng, sau đó tự chèn chữ bằng Photoshop/Canva.
  * *Mẹo DALL-E 3*: DALL-E viết chữ khá tốt. Nếu chữ bị lỗi, hãy ra lệnh lại: *"Rewrite the text on the phone screen to be exactly 'OK' and 'Chốt đơn'."*
* **Chỉnh sửa chi tiết nhỏ (Inpaint / Vary Region)**:
  * Trên Midjourney, sử dụng tính năng **Vary (Region)** để chọn riêng màn hình điện thoại và viết lại prompt mới cho riêng vùng đó để thay đổi giao diện chat theo ý muốn.
