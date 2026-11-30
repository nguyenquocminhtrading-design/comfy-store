# Kế hoạch Triển Khai: Phim 3D Dựng Sẵn (Blender/AI) + GSAP Canvas Scrubbing

## Mục tiêu
Chuyển đổi/bổ sung từ mô hình WebGL 3D tương tác thời gian thực sang giải pháp **Phim 3D dựng sẵn (Pre-rendered 3D Video) kết hợp GSAP ScrollTrigger Scrubbing trên HTML5 Canvas**:
- **Chất lượng hình ảnh điện ảnh (Photorealistic Studio Quality)**: Tạo cảm giác bóng đổ mịn, ánh sáng studio, không bị giới hạn hiệu năng của WebGL trên điện thoại yếu.
- **Kịch bản chuyển động (Motion Storyboard)**: Khi người dùng cuộn chuột (hoặc kéo thanh scrub):
  - Khung hình 1–30: BVS Comfy xoay 360 độ góc nhìn điện ảnh mềm mại.
  - Khung hình 31–60: Hiệu ứng bóc tách các lớp (Exploded view) từ từ bay lên theo trục Z, hiển thị rõ cấu trúc 8 lớp sinh học và vùng trung tâm xanh mint `#4DB6AC`.
- **Cơ chế tải thông minh (Smart Preload & Cache)**: Vẽ lên HTML5 Canvas với tốc độ 60fps mượt mà, không giật lag (Zero frame stuttering).
- **Cung cấp Blender Python Automation Script**: Giúp bạn có thể mở Blender trên máy tính bất kỳ lúc nào để tự động render lại toàn bộ 60–120 frame chất lượng 4K chỉ với 1 click.

---

## User Review Required
> [!IMPORTANT]
> Cần cài đặt thêm plugin `gsap` (đã có) cùng với việc tích hợp `ScrollTrigger` từ GSAP để bắt sự kiện cuộn trang mượt mà.
> Cung cấp sẵn bộ 60 khung hình chuẩn hóa độ phân giải tối ưu (WebP/Canvas) trong thư mục `public/frames/` để website chạy được ngay lập tức mà không phải chờ cài Blender.

---

## Kiến Trúc Triển Khai

```
comfy-store/
├── public/
│   └── frames/                 ← Thư mục chứa 60 khung hình WebP/JPG (frame_001.webp -> frame_060.webp)
├── scripts/
│   └── render_blender_pad.py   ← Script Python chạy trong Blender để tự động dựng mesh & render 60 frames
├── components/
│   ├── video-scrub-viewer.tsx  ← Component Canvas Scrubbing với GSAP ScrollTrigger
│   └── storefront.tsx          ← Tích hợp vào vị trí trung tâm giới thiệu cấu trúc sản phẩm
```

---

## Kịch Bản Chi Tiết & Các Bước Thực Hiện

### Bước 1: Tạo Script Tự Động Hóa Blender (`scripts/render_blender_pad.py`)
- Thiết lập camera xoay quanh sản phẩm (Turntable 360° từ frame 1 đến 30).
- Thiết lập keyframe đẩy cao các lớp (Exploded View từ frame 31 đến 60).
- Cài đặt hệ thống đèn 3 điểm (Key Light, Fill Light, Rim Light mint green `#4DB6AC`).
- Xuất chuỗi ảnh PNG/WebP theo kích thước chuẩn 1080x1080 hoặc 800x800.

### Bước 2: Tạo Bộ Khung Hình Chuẩn Cho Dự Án (`public/frames/`)
- Tạo bộ 60 khung hình mẫu chất lượng cao mô phỏng chuyển động xoay 360° kết hợp bóc tách exploded view của BVS Comfy (với tông màu Trắng ngà, Mint Green, và đường nét organic).
- Tối ưu dung lượng (WebP/Canvas Data) để đảm bảo tải cực nhanh dưới 1 giây.

### Bước 3: Xây Dựng Component `video-scrub-viewer.tsx`
- **HTML5 Canvas**: Vẽ lại khung hình chính xác theo tiến trình cuộn trang (`progress` từ 0.0 đến 1.0).
- **GSAP ScrollTrigger**:
  - Ghim cố định khung nhìn (`pin: true`) trong khoảng cuộn chuột mượt mà (vd: `end: "+=2000"`).
  - Tích hợp thanh trượt thủ công (Interactive Scrub Slider) để người dùng có thể kéo xem trực tiếp hoặc để tự động chạy video (Auto Play).
  - Hiển thị Text Caption chú thích đổi theo frame (Frame 1-30: "Thiết kế khí động học 360°" -> Frame 31-60: "8 lớp bảo vệ sinh học phân hủy tự nhiên").

### Bước 4: Tích Hợp Vào Storefront & Kiểm Thử Build
- Thêm vào [storefront.tsx](file:///c:/Users/Acer/Desktop/VGU/Eutreprenuer/comfy-store/components/storefront.tsx) với giao diện sang trọng, cao cấp.
- Chạy `npm run build` để đảm bảo code sạch, tối ưu hiệu năng.

---

## Kế Hoạch Kiểm Thử (Verification Plan)
1. **Kiểm thử hiệu năng (Frame Rate)**: Cuộn chuột liên tục lên xuống xem Canvas có đạt chuẩn 60fps mượt mà không bị khựng hình.
2. **Kiểm thử trên thiết bị di động / Responsive**: Kiểm tra canvas tự co giãn theo kích thước màn hình mà không bị vỡ tỉ lệ.
3. **Kiểm thử Build**: Chạy `npm run build` xác nhận không có lỗi runtime/build.
