# Kho Tài Liệu Ngôn Ngữ & Tri Thức Khoa Học Tiếng Anh (Open Corpora)

Thư mục này lưu trữ toàn bộ **12 bộ dữ liệu mở (Open-Licensed Corpora)** được tải tự động để xây dựng kho tri thức Tiếng Anh **CEFR A2 → C1** cho ứng dụng `New Language`.

> **Tái tạo & Kiểm chứng tự động:**  
> Các tệp dữ liệu thô (`01_*` → `05_*`) được đưa vào `.gitignore` để giữ kho mã nguồn nhẹ; bất cứ lúc nào cũng có thể tải lại nguyên bản và đối soát SHA-256 bằng 2 lệnh:
> ```bash
> node scripts/fetch-english-corpora.mjs
> node scripts/verify-english-corpora.mjs
> ```

---

## 1. Danh Mục 5 Trụ Cột Dữ Liệu Đã Tải (Tổng 12,21 MB · 12 Tệp)

### Trụ cột 1 — Từ vựng Chuẩn CEFR & Tần suất Lõi (`01_cefr_wordlists/`)
| Tệp | Bản ghi | Dung lượng | Giấy phép | Vai trò trong `New Language` |
| :--- | :---: | :---: | :--- | :--- |
| `cefrj-vocabulary-profile-1.5.csv` | 7.799 | 227,7 KB | CEFR-J Open License (TUFS) | Phân tầng từ vựng chuẩn A1–B2 + từ loại (POS) |
| `octanove-vocabulary-profile-c1c2-1.0.csv` | 2.136 | 45,4 KB | CC BY-SA 4.0 | Mở rộng phân tầng nâng cao C1–C2 |
| `NGSL-1.01.csv` | 2.800 | 111,3 KB | CC BY-SA 4.0 | 2.800 từ lõi phủ ~92% văn bản tiếng Anh thông dụng |
| `NAWL-1.0.csv` | 962 | 32,4 KB | CC BY-SA 4.0 | 962 từ học thuật & sách phi hư cấu (B2–C1) |

### Trụ cột 2 — Ngữ âm IPA (US / UK) & Trọng âm Âm tiết (`02_pronunciation_ipa/`)
| Tệp | Bản ghi | Dung lượng | Giấy phép | Vai trò trong `New Language` |
| :--- | :---: | :---: | :--- | :--- |
| `ipa-dict-en_US.txt` | 125.927 | 3.105,7 KB | MIT / CC BY-SA 4.0 | Tự động điền `ipaUs` chuẩn General American |
| `ipa-dict-en_UK.txt` | 65.119 | 1.644,7 KB | MIT / CC BY-SA 4.0 | Tự động điền `ipaUk` chuẩn Received Pronunciation |
| `cmudict.dict` | 135.166 | 3.533,7 KB | BSD-2-Clause | Tách âm tiết & đánh dấu trọng âm chính/phụ (`0/1/2`) cho `syllables` |

### Trụ cột 3 — Hình vị Gốc Latin–Hy Lạp & Cụm Động Từ (`03_morphology_phrasal/`)
| Tệp | Bản ghi | Dung lượng | Giấy phép | Vai trò trong `New Language` |
| :--- | :---: | :---: | :--- | :--- |
| `word-roots-borror.json` | 7.076 gốc từ | 909,5 KB | MIT (extract) / Borror | Mở rộng `RootFamilyEntry` và giải phẫu `morphemes` từ khoa học |
| `phrasal-verbs.json` | 3.350 cụm | 2.062,6 KB | MIT | Xây dựng kho Phrasal Verbs & Collocations thực chiến B1–C1 |

### Trụ cột 4 — Câu Song Ngữ Anh–Việt (`04_bilingual_en_vi/`)
| Tệp | Bản ghi | Dung lượng | Giấy phép | Vai trò trong `New Language` |
| :--- | :---: | :---: | :--- | :--- |
| `opus100-en-vi-sample.jsonl` | 1.000 cặp câu | 103,9 KB | Open / OPUS Attribution | Hạt giống khai thác câu ví dụ ngữ cảnh Anh–Việt (`exampleEn` / `exampleVi`) |

### Trụ cột 5 — Tri Thức Khoa Học Đời Sống "10 Vạn Câu Hỏi Vì Sao" (`05_science_knowledge/`)
| Tệp | Bản ghi | Dung lượng | Giấy phép | Vai trò trong `New Language` |
| :--- | :---: | :---: | :--- | :--- |
| `sciq-science-qa.jsonl` | 1.000 câu (884 có đoạn giải thích) | 590,1 KB | CC BY-NC 3.0 (AllenAI SciQ) | Tạo ngân hàng câu hỏi Đọc hiểu Khoa học & Checkpoint Exams (Vật lý, Hóa, Sinh, Trái Đất) |
| `simple-wiki-everyday-science.json` | 30 bài (21.125 từ) | 132,9 KB | CC BY-SA 4.0 (Wikimedia) | Kho bài gốc chuẩn hóa thành bài đọc phân cấp `EnglishGradedText` (A2 → C1) |

---

## 2. Kết Quả Kiểm Định Khả Năng Ghép Nối Tự Động (Cross-Join Diagnostics)

Chạy `node scripts/verify-english-corpora.mjs` xác nhận **12/12 tệp đạt chuẩn SHA-256 & cú pháp**, với độ phủ ghép nối thực tế cho tập mục tiêu **CEFR A2–C1**:

- **Phân bố CEFR (CEFR-J v1.5 + Octanove C1–C2):**
  `A1: 1.164` · **`A2: 1.411`** · **`B1: 2.446`** · **`B2: 2.778`** · **`C1: 1.111`** · `C2: 1.025`
- **Tổng số từ mục tiêu A2–C1 duy nhất:** **6.958 từ**
  - Khớp `ipa-dict (en-US)`: **6.651 từ (95,6%)**
  - Khớp `ipa-dict (en-GB)`: **6.366 từ (91,5%)**
  - Khớp `CMUdict (trọng âm)`: **6.651 từ (95,6%)**
  - Khớp đồng thời **CẢ 3 BỘ NGỮ ÂM (`en-US + en-GB + CMU Stress`)**: **6.262 từ (90,0%)**

---

## 3. Lưu Ý Bản Quyền & Ghi Nguồn (Attribution)

Khi biên dịch dữ liệu từ `corpora/english/` sang tài nguyên hiển thị trong ứng dụng web `New Language`, bắt buộc giữ nguyên trang/mục ghi nguồn (Attribution) trong phần Giới thiệu / Footer:
- **CEFR-J & Octanove Vocabulary Profile** (TUFS / Open Language Profiles, CC BY-SA 4.0)
- **NGSL & NAWL** (Browne, Culligan & Phillips, CC BY-SA 4.0)
- **ipa-dict** (open-dict-data, MIT / CC BY-SA 4.0) & **CMU Pronouncing Dictionary** (BSD-2-Clause)
- **Simple English Wikipedia** (Wikimedia Foundation contributors, CC BY-SA 4.0)
- **AllenAI SciQ** (CC BY-NC 3.0 — sử dụng phi thương mại / học tập nội bộ; nếu thương mại hóa cần thay thế phần câu hỏi bằng bộ biên soạn riêng hoặc nguồn CC BY/CC0).
