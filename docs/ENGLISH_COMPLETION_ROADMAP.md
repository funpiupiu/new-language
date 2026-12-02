# LỘ TRÌNH TỪNG BƯỚC HOÀN THIỆN PHÂN HỆ TIẾNG ANH (A2 → C1)
**Dự án:** `New Language` (React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Vitest)  
**Mục tiêu:** Chuyển hóa phân hệ Tiếng Anh từ bản MVP (48 từ · 4 bài học · 8 bài đọc · 1 bài thi) thành **nền tảng tri thức Tiếng Anh sâu & rộng A2 → C1** tập trung vào **Đọc hiểu Khoa học & Đời sống · Nghe tốc độ Tự nhiên · Nói giao tiếp Mạch lạc · Luyện tập & Thi Tổng Hợp định kỳ**.

---

## 1. Kiểm Toán Hiện Trạng (Baseline Audit) vs. Đích Đến C1

| Thành phần Tri thức | Hiện tại trong `src/languages/english/data/` | Kho Mở Đã Tải (`corpora/english/`) | Đích đến Hoàn thiện (A2 → C1) |
| :--- | :---: | :---: | :---: |
| **Từ vựng & Collocations** | **48 từ** (`vocab.ts` 21, `vocabAdvanced.ts` 12, `vocabScience.ts` 15) | **6.958 từ A2–C1** (90,0% khớp sẵn US IPA + UK IPA + CMU Stress) + **3.350 Phrasal Verbs** | **4.500–6.500 từ lõi & học thuật** phân tầng A2/B1/B2/C1 + Tra cứu Từ điển tích hợp |
| **Bài học Cấu trúc (`EnglishLessonUnit`)** | **4 bài** (`en-b1-u1` → `en-b2-u4`) | Giáo trình nền từ NGSL + NAWL + Phrasal Verbs + OPUS-100 | **32 bài học (8 Cụm × 4 bài)** phủ trọn 4 chặng A2→B1, B1→B2, B2→B2+, B2+→C1 |
| **Bài đọc Tri thức & Khoa học ("10 vạn câu hỏi vì sao")** | **8 bài** (3 bài tư duy/công việc + 5 bài Khoa học Đời sống) | **30 bài Simple Wikipedia Science** (21.125 từ) + **884 đoạn giải thích SciQ** | **60+ bài đọc phân cấp** (15 bài/chặng: Khoa học Đời sống, Công nghệ, Tâm lý, Xã hội) |
| **Ngữ âm & Gốc từ (`foundations.ts`)** | **6 cặp âm tối thiểu** + **10 họ gốc Latin/Hy Lạp** | **7.076 gốc từ Borror** + **135.166 mục CMUdict** | **14 cặp âm + Connected Speech** (Schwa, Linking, Flap T) + **40 họ gốc Latin–Hy Lạp** |
| **Bài Thi Tổng Hợp (`CheckpointExam`)** | **1 bài thi** (`en-checkpoint-1`) | **1.000 câu hỏi SciQ** (kèm 3 đáp án nhiễu + đoạn giải thích) | **8 Bài thi Cụm (sau mỗi 4 bài)** + **4 Bài thi Cổng Lên Trình** (B1, B2, B2+, C1) |

---

## 2. Kiến Trúc Dữ Liệu Quy Mô Lớn (Tránh Phình Bundle Web)

Hiện tại toàn bộ dữ liệu Tiếng Anh được `import` tĩnh từ các tệp `.ts`, nên nếu nhồi 5.000 từ + 60 bài đọc trực tiếp vào bundle chính sẽ làm trang web chậm khi tải trên GitHub Pages.  
Kiến trúc chuẩn cần triển khai từ **Bước 0**:

```mermaid
flowchart LR
    Raw["corpora/english/\n(12 tệp mở 12,21 MB)"] --> ETL["Build-time ETL Scripts\n(scripts/build-english-*.mjs)"]
    ETL --> Shards["public/data/en/\n(JSON phân mảnh theo cấp độ\nlexicon-a2.json ... c1.json\nreadings-sci-*.json)"]
    Shards --> Loader["Lazy Data Loader + Cache\n(src/languages/english/data/loader.ts)"]
    Loader --> UI["Giao diện Oxford Slate\n(StudyDesk · Lesson · Reader · SRS · Exam)"]
```

- **Tách 2 tầng dữ liệu:**
  1. **Tầng Lõi (Core Curriculum — nạp ngay):** Chỉ số mục lục (index metadata), 4 bài học đầu, và thẻ SRS đang học (< 150 KB).
  2. **Tầng Tri thức Mở rộng (On-Demand Shards trong `public/data/en/`):** Nạp lười (`fetch` + `IndexedDB`/memory cache) khi người dùng mở một cấp độ CEFR, tra cứu từ trong Inspector, hoặc mở bài đọc khoa học cụ thể.

---

## 3. Lộ Trình Triển Khai Chi Tiết Từng Bước (7 Bước · Phase 0 → Phase 6)

### Bước 0 (Phase 0) — Hạ Tầng Kho Dữ Liệu & Pipeline Nạp Lười (Tuần 1)
> **Mục tiêu:** Thiết lập bộ máy tự động hóa biến 12 tệp dữ liệu mở thành kho JSON chuẩn hóa `EnglishVocabEntry` & `EnglishGradedText` mà không làm chậm ứng dụng.

1. **Hoàn tất kho dữ liệu mở (ĐÃ HOÀN THÀNH):**
   - Chạy `node scripts/fetch-english-corpora.mjs` (12 tệp, 12,21 MB) và `node scripts/verify-english-corpora.mjs` (12/12 PASS, 90,0% khớp đủ 3 bộ ngữ âm).
2. **Viết Pipeline biên dịch Từ điển Lõi (`scripts/build-english-lexicon.mjs`):**
   - Hợp nhất `cefrj-vocabulary-profile-1.5.csv` + `octanove-vocabulary-profile-c1c2-1.0.csv` + `NGSL-1.01.csv` + `NAWL-1.0.csv`.
   - Tự động gắn `ipaUs` (`ipa-dict-en_US.txt`), `ipaUk` (`ipa-dict-en_UK.txt`), và tách trọng âm `syllables` từ `cmudict.dict`.
   - Đánh dấu cờ ưu tiên `isNgsl`, `isNawl`, `frequencyRank` để ưu tiên học từ giá trị cao trước.
   - Xuất ra 4 tệp phân mảnh: `public/data/en/lexicon-a2.json`, `lexicon-b1.json`, `lexicon-b2.json`, `lexicon-c1.json` + 1 tệp chỉ mục tìm kiếm nhanh `lexicon-index.json`.
3. **Xây dựng Lazy Loader (`src/languages/english/data/loader.ts`):**
   - Giữ tương thích 100% với 48 từ biên soạn tay hiện tại (ưu tiên ghi đè bản biên soạn tay giàu `contrastiveNoteVi` & `collocations` lên trên bản nền tự động).
   - Cho phép `EnglishLinguisticInspector` tra cứu tức thì bất kỳ từ nào trong 6.958 từ A2–C1.
- **Tiêu chí Nghiệm thu (DoD):** `npm run build` giữ chunk JS chính < 350 KB; tra cứu được > 6.200 từ A2–C1 kèm IPA US/UK & trọng âm; toàn bộ Vitest PASS.

---

### Bước 1 (Phase 1) — Làm Giàu Kho Từ Vựng, Nghĩa Việt, Collocations & Phrasal Verbs (Tuần 2–3)
> **Mục tiêu:** Chuyển từ "từ điển khung có IPA" sang **kho từ vựng học thuật thực chiến cho người Việt** (có nghĩa Việt chính xác, Collocations, Phrasal Verbs và câu Cloze).

1. **Phân lớp biên soạn 2 tầng (Smart Curation):**
   - **Tầng 1 — 1.200 Từ & Cụm Cốt Lõi (Biên soạn sâu 100%):** Ưu tiên giao điểm của `NGSL + NAWL + CEFR A2–B2` và từ vựng xuất hiện trong các bài đọc Khoa học Đời sống. Mỗi mục có đủ: `meaningVi`, 2–3 `collocations`, `morphemes`, `contrastiveNoteVi` (bẫy tư duy Việt–Anh), `exampleEn`/`exampleVi`, và `cloze`.
   - **Tầng 2 — 5.000+ Từ Mở rộng (Bán tự động + Rà soát):** Gắn nghĩa Việt chuẩn, từ loại, IPA US/UK, trọng âm và câu ví dụ từ `opus100-en-vi-sample.jsonl` để phục vụ tra cứu không gián đoạn khi đọc sách/bài luận.
2. **Tích hợp Kho 300+ Phrasal Verbs Thực Chiến (từ `phrasal-verbs.json`):**
   - Nhóm theo **logic tiểu từ không gian** (*up = hoàn tất/tăng, out = lộ ra/cạn, through = xuyên suốt, off = tách rời, over = xem xét lại*) thay vì liệt kê A–Z.
   - Bổ sung bộ lọc **Phrasal Verbs** & **Academic (NAWL)** trong Deck Explorer của `EnglishReviewView`.
3. **Mở rộng Nền tảng Ngữ âm & Hình vị (`foundations.ts`):**
   - Nâng từ 6 lên **14 Cặp âm Tối thiểu** + thêm tab **Connected Speech** (Âm Schwa `/ə/`, Linking phụ–nguyên âm, Flap T, Elision).
   - Nâng từ 10 lên **40 Họ Gốc từ Latin–Hy Lạp** (khai thác trực tiếp từ `word-roots-borror.json`: *bio, geo, therm, photo, chron, psych, graph, log, dict, spect, struct, tract, port, fer, mit, scrib, vis, aud...*).
- **Tiêu chí Nghiệm thu (DoD):** Có ít nhất 1.200 mục từ giàu ngữ cảnh sẵn sàng đẩy vào SRS 3 chế độ (Nhận diện · Cloze · Audio-First); 14 cặp âm + 40 họ gốc từ hoạt động mượt trên `EnglishFoundationsView`.

---

### Bước 2 (Phase 2) — Hoàn Thiện Chặng 1: A2 → B1 (Tái Thiết Âm Thanh & Khoa Học Nền) (Tuần 4–5)
> **Mục tiêu:** Phủ kín nền tảng A2→B1 với **8 bài học (Cụm #1 + Cụm #2)**, **15 bài đọc Khoa học & Đời sống A2–B1**, và **Bài Thi Tổng Hợp #2 (Cổng B1)**.

1. **Giáo trình 8 Bài học (2 Cụm × 4 bài):**
   - **Cụm #1 (Unit 01–04 — Đã có, nâng cấp Quiz Tầng 1):** Bổ sung đủ 5 dạng bài tập cuối bài (*Auditory Ear-Training · Collocation Cloze · Error Spotting Việt–Anh · Register Shift · Shadowing/Retell*) + nút 1 chạm **"Đẩy câu sai vào SRS"**.
   - **Cụm #2 (Unit 05–08 — Mới, chuyên sâu A2→B1):**
     * Unit 05: *Daily Physics & Habits* (Present Simple vs Continuous trong giải thích quy luật tự nhiên)
     * Unit 06: *Stories & Cause–Effect* (Past Simple vs Past Continuous — kể lại sự cố & thí nghiệm)
     * Unit 07: *Asking Why & Comparing* (So sánh chính xác & câu hỏi mở trong giao tiếp)
     * Unit 08: *Everyday Explanations* (Phrasal Verbs cốt lõi + khung nói 3-Sentence Answer)
2. **15 Bài Đọc "10 Vạn Câu Hỏi Vì Sao" (A2–B1, 150–250 từ/bài):**
   - Biên soạn phân cấp từ gói `simple-wiki-everyday-science.json` đã tải (*Rainbow, Lightning, Sound, Sleep, Yawn, Fever, Ice, Soap, Rust, Season, Tide, Photosynthesis...*).
   - Mỗi bài có: phân đoạn chạm từ mở Inspector, bật/tắt IPA & dịch Việt, 3 câu hỏi đọc hiểu nhanh (khai thác từ `sciq-science-qa.jsonl`), và khung **Read & Retell 60 giây**.
3. **Bài Thi Tổng Hợp #2 (Cổng Lên Trình B1 — `en-checkpoint-2`):**
   - 4 phần chuẩn (Nghe hiểu 25% · Đọc khoa học 30% · Phản xạ Cụm từ & Thời gian 25% · Nói 60s + Rubric 20%) + Báo cáo Chẩn đoán 4 kỹ năng.
- **Tiêu chí Nghiệm thu (DoD):** Hoàn thiện 8 bài học + 15 bài đọc A2–B1 + 2 Checkpoint Exams; unit test xác thực toàn bộ `vocabId` tham chiếu trong bài đọc/bài học đều tồn tại (zero broken links).

---

### Bước 3 (Phase 3) — Hoàn Thiện Chặng 2: B1 → B2 (Đọc Tri Thức & Connected Speech) (Tuần 6–8)
> **Mục tiêu:** Đưa người học từ "học tiếng Anh" sang **"đọc hiểu tri thức thực tế & nghe tốc độ tự nhiên"** với **12 bài học (Cụm #3–#5)**, **18 bài đọc B1+–B2 (300–550 từ)**, và **3 Bài Thi Tổng Hợp (#3, #4, #5 — Cổng B2)**.

1. **Giáo trình 12 Bài học (Unit 09–20 · 3 Cụm):**
   - **Cụm #3 (Unit 09–12 — Khoa học Cơ thể & Não bộ):** *Circadian Rhythm, Memory, Caffeine, Immune System* — Trọng tâm: Câu bị động trong văn khoa học, Mệnh đề quan hệ rút gọn, Connected Speech (Linking & Schwa).
   - **Cụm #4 (Unit 13–16 — Công nghệ, Tư duy & Ra quyết định):** *Algorithms, Cognitive Biases, Deep Work, Trade-offs* — Trọng tâm: Conditionals (Type 1/2/3 & Mixed), Hedging (*tend to, arguably, appears to*), NAWL Collocations.
   - **Cụm #5 (Unit 17–20 — Trái Đất, Vũ trụ & Lập luận Mạch lạc):** *Greenhouse Effect, Earthquakes, Doppler Effect, Gravity* — Trọng tâm: Discourse Markers (*whereas, consequently, nonetheless*), kỹ năng Read & Retell 90 giây.
2. **18 Bài Đọc Khoa học & Tri thức B1+–B2:**
   - Biên soạn từ `simple-wiki-everyday-science.json` + đoạn giải thích `sciq-science-qa.jsonl` (mức 300–550 từ, tỷ lệ từ quen 90–95%).
   - Tích hợp **Ngân hàng Câu hỏi Khoa học (Science Quiz Bank)** sinh từ 884 đoạn giải thích `SciQ` cho phần luyện đọc hiểu nhanh cuối bài.
3. **3 Bài Thi Tổng Hợp (`en-checkpoint-3`, `en-checkpoint-4`, `en-checkpoint-5` — Cổng B2).**
- **Tiêu chí Nghiệm thu (DoD):** Đủ 20 bài học + 33 bài đọc + 5 Checkpoint Exams; hỗ trợ chuyển đổi mượt giọng `en-US` ↔ `en-GB` trên mọi bài nghe.

---

### Bước 4 (Phase 4) — Hoàn Thiện Chặng 3: B2 → B2+ (Sách Phi Hư Cấu & Lập Luận Phản Biện) (Tuần 9–10)
> **Mục tiêu:** Rèn đọc bài luận dài **600–900 từ**, nghe thảo luận nhiều luồng quan điểm và nói lập luận phản biện 3–5 phút.

1. **Giáo trình 8 Bài học (Unit 21–28 · Cụm #6 & #7):**
   - **Cụm #6 (Unit 21–24 — Phân tích Dữ liệu, Hệ thống & Khoa học Sâu):** *Bioluminescence, Fermentation, Black Holes, Aurora* — Cấu trúc đảo ngữ nhấn mạnh, danh từ hóa (*Nominalization*), giải mã câu phức nhiều mệnh đề.
   - **Cụm #7 (Unit 25–28 — Phản biện Lịch sự & Thuyết phục):** Công thức phản biện 2 bước (*Acknowledge merit + Caveat*), khung **PREP / Context–Trade-off–Recommendation**, sắc thái từ vựng chính xác (*mitigate, feasible, caveat, nuance, corroborate*).
2. **15 Bài Đọc Chuyên sâu B2–B2+ (600–900 từ):**
   - Kết hợp bài tiểu luận khoa học chuyên sâu + tóm tắt tư tưởng sách phi hư cấu (*Behavioral Economics, Systems Thinking, Sleep Science, Climate Physics*).
   - Thêm công cụ **Active Reading Highlighter** (gạch chân 1 luận điểm chính + lưu 3 Collocations vào SRS ngay trên giao diện đọc).
3. **2 Bài Thi Tổng Hợp (`en-checkpoint-6`, `en-checkpoint-7` — Cổng B2+).**
- **Tiêu chí Nghiệm thu (DoD):** Đủ 28 bài học + 48 bài đọc + 7 Checkpoint Exams; tích hợp đồng hồ đo tốc độ đọc **WPM (Words Per Minute)** trong `EnglishGradedReader`.

---

### Bước 5 (Phase 5) — Hoàn Thiện Chặng 4: B2+ → C1 (Tri Thức Tự Nhiên & Giao Tiếp Tinh Tế) (Tuần 11–12)
> **Mục tiêu:** Hoàn tất hành trình A2 → C1 với **4 bài học đỉnh cao (Cụm #8: Unit 29–32)**, **12 bài tiểu luận C1 (800–1.200 từ)**, và **Bài Thi Đích C1 (`en-checkpoint-c1-final`)**.

1. **Giáo trình 4 Bài học C1 (Unit 29–32 · Cụm #8):**
   - Unit 29: *Reading Between the Lines* (Ngụ ý, ẩn dụ khoa học, giọng điệu tác giả)
   - Unit 30: *Register Shifting* (Chuyển mượt từ Spoken đời thường sang Executive/Academic)
   - Unit 31: *Instant Paraphrasing & Feynman Technique* (Giải thích khái niệm phức tạp bằng ngôn ngữ đơn giản không bị khựng)
   - Unit 32: *Facilitating Deep Discussions* (Dẫn dắt cuộc trò chuyện, tổng hợp đa góc nhìn)
2. **12 Bài Tiểu Luận C1 (800–1.200 từ):**
   - Chủ đề liên ngành: Vật lý lượng tử đời thường, Thần kinh học ý thức, Kinh tế học hành vi, Lịch sử khoa học & Trí tuệ nhân tạo.
3. **Bài Thi Tổng Hợp Đích C1 (`en-checkpoint-8` / `C1 Mastery Exam`):**
   - 25–30 phút, 4 phần chuẩn C1 (nghe tốc độ `1.0×–1.1×`, đọc hiểu ngụ ý 800 từ, tinh chỉnh sắc thái từ vựng, trình bày Feynman 3 phút tự chấm Rubric).
- **Tiêu chí Nghiệm thu (DoD):** Hoàn tất 32 bài học (8 Cụm), 60+ bài đọc, 8 Checkpoint Exams + 1 C1 Mastery Exam; cập nhật `englishPlugin.meta.proficiencyScale` thành `'CEFR A2–C1'`.

---

### Bước 6 (Phase 6) — Nâng Cấp Trải Nghiệm Nghe–Nói, Kiểm Thử Tự Động & Đóng Gói (Tuần 13)
> **Mục tiêu:** Đảm bảo độ tin cậy sản phẩm ở quy mô 6.000+ từ & 60+ bài đọc trên cả LAN nội bộ (`:3003`) lẫn GitHub Pages.

1. **Nâng cấp Âm thanh & Luyện Nói (Speaking Lab):**
   - Ghi âm trực tiếp trong trình duyệt (`MediaRecorder API` lưu tạm trong phiên, không gửi ra ngoài) để người học tự nghe lại bài **Shadowing** & **Read & Retell** đối chiếu với Audio mẫu.
   - Bổ sung tốc độ nghe `1.15×` cho chặng B2+→C1 (hiện có `0.75×` và `1.0×`).
2. **Kiểm thử Dữ liệu Tự động (Content Integrity Test Suite trong `tests/`):**
   - Viết test Vitest kiểm tra toàn bộ dữ liệu Tiếng Anh:
     * Không trùng `id` trên toàn bộ Từ vựng, Bài học, Bài đọc, Bài thi.
     * 100% `vocabId` trong `dialogue`, `readings`, `lessons` đều trỏ tới mục từ hợp lệ.
     * 100% `correctIndex` nằm trong phạm vi `options.length`.
     * Mọi bài đọc đều khớp `wordCount` thực tế và có đủ bản dịch Việt.
3. **Tối ưu Hiệu năng & Xuất bản:**
   - Kiểm tra Lighthouse / bundle size (`npm run build`), xác nhận `IndexedDB` / `localStorage` migration an toàn cho người dùng đang học dở, và cập nhật trang ghi nguồn bản quyền (Attribution) cho toàn bộ 12 bộ dữ liệu mở.

---

## 4. Thứ Tự Ưu Tiên Thực Thi Ngay Tiếp Theo (Next Action)

Để thấy hiệu quả rõ rệt nhất trên ứng dụng web ngay lập tức, đề xuất triển khai theo **chuỗi cuốn chiếu** (mỗi bước xong đều build + test + dùng được ngay):

1. **Ngay bước tiếp theo (Sprint 1):** Viết `scripts/build-english-lexicon.mjs` + `src/languages/english/data/loader.ts` để nạp **6.958 từ CEFR A2–C1** (kèm IPA US/UK & trọng âm CMU) vào `EnglishLinguisticInspector` và Deck Explorer — giải quyết dứt điểm bài toán "kho từ còn mỏng".
2. **Sprint 2:** Sinh **15 bài đọc Khoa học Đời sống A2–B1** từ `simple-wiki-everyday-science.json` + câu hỏi kiểm tra từ `sciq-science-qa.jsonl` và mở rộng **Unit 05–08 + Checkpoint Exam #2 (Cổng B1)**.
3. **Sprint 3–5:** Cuốn chiếu lần lượt **Chặng 2 (B1→B2)**, **Chặng 3 (B2→B2+)** và **Chặng 4 (B2+→C1)** cùng nâng cấp ghi âm tự đối chiếu và bộ test toàn vẹn dữ liệu.
