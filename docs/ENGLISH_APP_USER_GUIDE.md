# Hướng Dẫn Sử Dụng App `New Language` — Mục Tiếng Anh Từ Đầu Đến Cuối

**Sơ đồ trực quan đi kèm:**
- Draw.io (chỉnh sửa được): [ENGLISH_APP_USER_GUIDE_FLOWCHART.drawio](./ENGLISH_APP_USER_GUIDE_FLOWCHART.drawio)
- PDF 2 trang (in/xem nhanh): [ENGLISH_APP_USER_GUIDE_FLOWCHART.pdf](./ENGLISH_APP_USER_GUIDE_FLOWCHART.pdf)

---

## 1. Sơ Đồ Hành Trình Tổng Thể (A → Z)

```mermaid
flowchart TD
    S1["1. Mở App\nLAN: localhost:3003\nHTTPS (có Micro): funpiupiu.github.io/new-language"] --> S2["2. Chọn Tiếng Anh (En)\nở bộ chọn ngôn ngữ góc trên trái"]
    S2 --> S3["3. Cài đặt Thanh công cụ (Topbar)\nUS/UK · 0.75x/1.0x/1.15x · IPA (P) · Cụm từ (T) · Dịch (V) · Tra từ (Ctrl+K)"]
    S3 --> HUB["TRUNG TÂM BÀN HỌC (/)\nTừ trong ngày · Chuỗi Streak · Mục tiêu 5/5 · Tiến độ 3 Chặng"]

    HUB --> T1["1. Nền tảng (/foundations)\n14 Cặp âm A/B · 6 Nối âm\n500 Gốc từ · 8 Nhập vai Đời sống"]
    HUB --> T2["2. Bài học (/lessons)\n12 Unit Flagship · 4 Bước\nTrục SVG · Ghép câu · Speech Coach"]
    HUB --> T3["3. Phòng đọc (/reader)\n133 Bài đọc · Nghe mù\nĐọc đuổi · WPM · Retell 60s"]
    HUB --> T4["4. Từ điển (/dictionary)\n8.648 Từ A–Z · 1.658 Phrasal Verbs\nLưu nhanh 10 từ vào SRS"]
    HUB --> T5["5. Ôn tập SRS (/review)\n3 chế độ ôn · SM-2\nChấm 1–4 · Lọc Leech"]
    HUB --> T6["6. Kỳ thi (/exam)\n3 Checkpoint 4 kỹ năng\n760 câu SciQ"]

    T1 & T2 & T3 & T4 & T5 & T6 --> END["Tự động lưu localStorage · Cộng Streak\nSao lưu JSON định kỳ qua Phím tắt & Sao lưu (?)"]
```

---

## 2. Hướng Dẫn Thao Tác Nhanh Theo 4 Luồng Cốt Lõi

### Luồng A · Học trọn 1 Unit (`/lessons`)
1. Chọn **Chặng** (`Unit 01–04`, `Unit 05–08 · Cổng B1`, `Unit 09–12 · Cổng B2`) và bấm vào Unit cần học.
2. **Bước 01 (Hội thoại):** Bật **Nghe mù** nghe 1 lượt trước → bấm **Shadowing** đọc đuổi → trả lời **Câu hỏi nghe nhanh**.
3. **Bước 02 (Cụm từ & Gốc):** Học **Ma trận Collocation** (tránh dịch word-by-word) + **Huấn luyện Phát âm/Nối âm** → bấm **Lưu tất cả vào SRS**.
4. **Bước 03 (Trục thời gian & Bài giảng):** Xem sơ đồ **Trục thời gian SVG**, đọc **3 Chương** (kèm *10 Vạn Câu Hỏi Vì Sao*) và **Khung câu mẫu**.
5. **Bước 04 (Thực hành 4 tầng):** Làm lần lượt **Nghe chép cụm** → **Soi lỗi & Sửa câu** → **Ghép câu chủ động** → **Trắc nghiệm** → **Thu âm Nói 60–90s** (Live Speech Coach tự chép lời và đánh dấu cụm từ đã dùng).

### Luồng B · Đọc Tri thức & Luyện nói (`/reader`)
1. Chọn nhóm bài (**Khoa học Đời sống**, **Tư duy & Công việc**, hoặc **6 lĩnh vực Tri thức Đa ngành**). Trên điện thoại, bấm nút **Chọn bài đọc** để mở/đóng danh sách gọn.
2. Bấm **Nghe trước (ẩn chữ)** 1 lượt → mở chữ và bấm **Đọc đuổi từng đoạn**.
3. Chạm vào từ gạch chân để mở **Giải phẫu từ** (IPA, trọng âm, gốc từ, collocation) và bấm **Lưu SRS**.
4. Cuối bài, bấm **Đánh dấu Đã đọc & Lưu WPM**, làm câu hỏi đọc hiểu (nếu có), và thu âm **Read & Retell 60 giây**.

### Luồng C · Nhập vai Giao tiếp Đời sống (`/foundations?tab=roleplay`)
1. Chọn 1 trong **8 Tình huống Đời sống** (Quán cà phê, Khám bệnh, Sân bay/Khách sạn, Họp nhóm, Phỏng vấn, Xã giao, Mua sắm, Xử lý sự cố).
2. Bấm **Nghe đối phương** → đọc nhiệm vụ & cảnh báo **Tránh dịch từng chữ** → bấm **Bắt đầu thu** để nói phản xạ (hệ thống tự tick xanh cụm từ mục tiêu).
3. Mở **Câu trả lời chuẩn bản xứ** để nghe đối chiếu rồi sang lượt tiếp theo.

### Luồng D · Từ điển, Ôn SRS & Sao lưu Dữ liệu (`/dictionary`, `/review`, `?`)
1. **Tra cứu mọi nơi:** Nhấn `Ctrl+K` (hoặc bấm nút **Tra từ** trên Topbar) từ bất kỳ trang nào, hoặc mở tab **Từ điển** (`/dictionary`) để duyệt A–Z, lọc CEFR / Từ loại / Phrasal Verbs và bấm **Lưu nhanh 10 từ đầu vào SRS**.
2. **Ôn SRS hằng ngày:** Mở **Ôn tập** (`/review`), đổi linh hoạt 3 chế độ (*Nhận diện*, *Collocation Cloze*, *Nghe chép*) và chấm trung thực theo 4 mức `1 Quên · 2 Khó · 3 Tốt · 4 Dễ`.
3. **Sao lưu dữ liệu:** Mở **Phím tắt & Sao lưu (`?`)** ở góc dưới thanh bên để xuất tệp JSON dự phòng hoặc nhập lại khi chuyển thiết bị.

---

## 3. Bảng Phím Tắt & Lưu Ý Khi Dùng Điện Thoại

| Phím tắt | Chức năng |
| :---: | :--- |
| `Ctrl + K` / `Cmd + K` | Mở **Tra cứu nhanh Từ điển** (8.648 từ & 1.658 Phrasal Verbs) từ mọi màn hình |
| `P` | Bật / tắt phiên âm **IPA** trên từ khóa |
| `T` | Bật / tắt tô màu **Cụm từ / Collocations** |
| `V` | Bật / tắt bản **Dịch Tiếng Việt** |
| `?` | Mở hộp thoại **Phím tắt & Sao lưu / Khôi phục JSON** |
| `Esc` | Đóng bảng Giải phẫu / Thoát chế độ tập trung Zen |

> **Lưu ý trên điện thoại:** Để dùng nút **Thu âm Micro & Chép lời trực tiếp (Live Speech Coach)** trên điện thoại, hãy mở bản **HTTPS trên GitHub Pages** (`https://funpiupiu.github.io/new-language/`) bằng Chrome/Edge (trình duyệt di động mặc định chặn Micro trên địa chỉ HTTP LAN).
