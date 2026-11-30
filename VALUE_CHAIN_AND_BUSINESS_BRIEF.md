# Comfy — Business Brief & Value Chain

> **Trạng thái tài liệu:** Bản làm việc, rà soát theo thông tin hiện có trong website và hồ sơ dự án. Đây không phải chứng nhận về thành phần, quy trình sản xuất, an toàn hay tác động môi trường của sản phẩm.

## Brief ngắn để giới thiệu Comfy

Comfy là dự án sinh viên tại TP.HCM giới thiệu các sản phẩm chăm sóc kinh nguyệt với thông tin quy cách và giá rõ ràng. Danh mục hiện có hai lựa chọn: **Pure Day** (8 miếng, dài 23 cm, 25.000đ/gói) và **Overnight** (4 miếng, dài 31 cm, 25.000đ/gói). Mô tả sản phẩm do dự án cung cấp có nhắc đến bã mía và sợi tre; thành phần đầy đủ cần được đối chiếu với hồ sơ kỹ thuật của nhà sản xuất. Website hỗ trợ xem thông tin sản phẩm và gửi yêu cầu đặt hàng; nhóm Comfy xác nhận phí giao hàng và kiểm tra thanh toán thủ công.

## Định vị giá trị khách hàng

| Nhu cầu | Giá trị Comfy có thể mô tả từ thông tin hiện tại | Trạng thái |
| --- | --- | --- |
| Chọn sản phẩm phù hợp thời điểm dùng | Hai lựa chọn ghi rõ ban ngày/ban đêm, chiều dài và số miếng | Có thông tin SKU trên website |
| Biết chi phí trước khi gửi yêu cầu | Giá từng gói hiển thị là 25.000đ; phí giao được xác nhận riêng trước khi thanh toán | Chính sách phí còn cần chốt |
| Đặt hàng thuận tiện | Có giỏ hàng và biểu mẫu nhận thông tin giao hàng; nhóm kiểm tra chuyển khoản thủ công | Cần cấu hình Supabase và SMTP trước khi nhận đơn public |
| Hiểu rõ vật liệu | Mô tả hiện tại của dự án nhắc bã mía và sợi tre | Cần hồ sơ thành phần của nhà sản xuất trước khi khẳng định như dữ kiện kỹ thuật |

Không dùng các câu như “an toàn tuyệt đối”, “không gây kích ứng”, “không độc hại”, “phân hủy hoàn toàn”, “100% hữu cơ” hoặc so sánh tác động môi trường nếu chưa có bằng chứng phù hợp với sản phẩm và điều kiện áp dụng.

## Chuỗi giá trị Comfy

Chuỗi dưới đây mô tả những gì đã biết và những mắt xích cần được xác minh trước khi giới thiệu chúng như hoạt động thực tế của doanh nghiệp.

```mermaid
flowchart LR
    A[Nhà cung cấp và nguyên liệu<br/>cần xác minh] --> B[Sản xuất và kiểm tra chất lượng<br/>cần hồ sơ nhà sản xuất]
    B --> C[Hai quy cách sản phẩm<br/>Pure Day / Overnight]
    C --> D[Website<br/>thông tin, giỏ hàng, yêu cầu đặt]
    D --> E[Xác nhận phí giao và thanh toán<br/>nhóm Comfy xử lý thủ công]
    E --> F[Hỗ trợ sau đặt hàng<br/>chính sách cần hoàn thiện]
```

### Hoạt động sơ cấp

| Hoạt động | Thông tin hiện có | Cần xác minh hoặc hoàn thiện |
| --- | --- | --- |
| **Hậu cần đầu vào** | Chưa có tên nhà cung cấp, nguồn gốc hoặc thông số nguyên liệu trong hồ sơ website. Mô tả dự án có nhắc bã mía và sợi tre. | Nhà cung cấp, thành phần chính/phụ, hồ sơ truy xuất, tiêu chuẩn bảo quản và chứng nhận nếu có. |
| **Vận hành và sản xuất** | Chưa có tài liệu xác nhận nhà sản xuất, công nghệ, quy trình hoặc chuẩn kiểm tra chất lượng. | Đơn vị sản xuất, quy trình thực tế, tiêu chuẩn thử nghiệm, báo cáo kiểm nghiệm và cách xử lý lô lỗi. |
| **Hậu cần đầu ra** | Website dự kiến nhận đơn thử tại TP.HCM; phí giao được nhóm xác nhận trước khi thanh toán. | Đơn vị giao hàng, khu vực phục vụ, mức phí, thời gian dự kiến, đóng gói và xử lý đơn thất lạc. |
| **Tiếp thị và bán hàng** | Website trình bày Pure Day và Overnight, quy cách, giá; có giỏ hàng song ngữ và mô hình 3D minh họa. | Chỉ xuất bản claim sản phẩm khi có hồ sơ đối chiếu; mô hình 3D không thay thế sơ đồ kỹ thuật. |
| **Dịch vụ** | Nhóm kiểm tra giao dịch chuyển khoản và liên hệ xác nhận đơn thủ công. | Thời gian phản hồi, kênh liên hệ, đổi trả, hủy đơn và quy trình xử lý khiếu nại. |

### Hoạt động hỗ trợ

| Hoạt động | Trạng thái hiện tại / hướng triển khai |
| --- | --- |
| **Hạ tầng doanh nghiệp** | Nhóm cần phân công người phụ trách đơn, truy cập dữ liệu và cập nhật trạng thái. Chỉ thành viên được cấp quyền mới truy cập Supabase dashboard. |
| **Quản trị nguồn nhân lực** | Hồ sơ hiện xác định Comfy là dự án sinh viên; vai trò, năng lực chuyên trách và quy trình bàn giao cần được nhóm xác nhận. |
| **Phát triển công nghệ** | Website Next.js; viewer Three.js là minh họa hình khối. Dữ liệu đơn dự kiến lưu ở Supabase; Vercel hosting được thực hiện ở bước sau. |
| **Mua sắm** | Chưa có dữ liệu xác nhận điều khoản mua nguyên liệu hoặc hợp đồng với nhà sản xuất. Cần lưu hồ sơ nhà cung cấp và bằng chứng cho mọi chứng nhận được dùng trong truyền thông. |

## Giả định và danh sách kiểm tra trước khi xuất bản

- **Thông tin SKU:** lấy từ danh mục website hiện có; nhóm cần xác nhận giá và quy cách còn hiệu lực.
- **Vật liệu:** chỉ dẫn như mô tả dự án, chưa xem là bảng thành phần đầy đủ. Yêu cầu bảng thành phần hoặc tài liệu tương đương từ nhà sản xuất.
- **An toàn và hiệu năng:** cần báo cáo kiểm nghiệm có phạm vi phù hợp; không suy diễn từ tài liệu nghiên cứu chung sang sản phẩm Comfy.
- **Môi trường:** cần xác định thành phần từng lớp, điều kiện xử lý sau sử dụng và bằng chứng thử nghiệm trước khi dùng claim phân hủy hoặc so sánh tác động.
- **Vận hành bán hàng:** chốt phí/khu vực giao, thời gian xử lý, đổi trả, liên hệ hỗ trợ và thông báo quyền riêng tư.
- **Mô hình 3D:** dùng để giúp khách quan sát hình dáng; màu, cấu tạo và chuyển động không đại diện cho thông số kỹ thuật.

### Nguồn rà soát

- Danh mục sản phẩm và nội dung đang có trong website Comfy.
- Hồ sơ nghiên cứu Comfy trong workspace, trong đó các ý tưởng vật liệu và tác động được trình bày như định hướng/khung nghiên cứu, không phải kiểm nghiệm xác nhận sản phẩm.

Ngày rà soát: 28/11/2026.
