# Tài Liệu Tổng Hợp Nội Dung & Thiết Kế Cơ Sở Dữ Liệu — Phân Hệ Tiếng Anh (`New Language`)

**Phiên bản:** 1.0 · **Cập nhật:** 2026-12-03  
**Phạm vi:** Tổng hợp toàn bộ kho tri thức Tiếng Anh (A1 → C1) và đặc tả kiến trúc Cơ sở Dữ liệu (CSDL) 3 tầng phục vụ cả **Static Web (GitHub Pages / LAN `:3003`)** lẫn lộ trình mở rộng **SQLite / PostgreSQL**.

---

## 1. Tổng Quan Kho Nội Dung Hiện Hành (Content Inventory Snapshot)

### 1.1. Tầng Dữ Liệu Thô Mở (`corpora/english/` — Gitignored, Tái lập qua CLI)
Được tải và kiểm định toàn vẹn qua `scripts/fetch-english-corpora.mjs` và `scripts/fetch-english-wave1-corpora.mjs`:
- **Từ vựng CEFR & Tần suất:** `CEFR-J v1.5` (7.799 dòng A1–B2), `Octanove C1-C2` (2.136 dòng), `NGSL 1.01` (2.800 từ lõi), `NAWL 1.0` (962 từ học thuật), `NGSL-Spoken v1.2` (722 dòng từ lõi nói).
- **Ngữ âm & Trọng âm:** `ipa-dict en-US` (125.927 mục), `ipa-dict en-GB` (65.119 mục), `CMUdict` (135.166 mục trọng âm ARPAbet).
- **Hình thái & Cụm động từ:** `Borror Word Roots` (7.076 gốc Latin–Hy Lạp), `English Phrasal Verbs` (3.350 cụm).
- **Song ngữ & Tri thức Khoa học:** `Kaikki viwiktionary` (119.020 mục Anh→Việt), `OPUS-Tatoeba EN–VI` (6.781 cặp câu sạch), `Simple English Wikipedia Science` (30 bài, 21.125 từ), `AllenAI SciQ` (1.000 câu hỏi khoa học).

### 1.2. Tầng Dữ Liệu Biên Dịch Nạp Lười (`public/data/en/` — JSON Shards)
| Tệp Shard | Số lượng bản ghi | Độ phủ & Đặc tả nổi bật |
| :--- | :---: | :--- |
| `lexicon-a1.json` | **1.063 từ** | Từ lõi đời sống A1 (*water, sleep, brain, friend, coffee...*) |
| `lexicon-a2.json` | **1.241 từ** | Nền tảng giao tiếp A2 |
| `lexicon-b1.json` | **2.139 từ** | Trung cấp B1 |
| `lexicon-b2.json` | **2.417 từ** | Trung cao cấp B2 |
| `lexicon-c1.json` | **913 từ** | Cao cấp C1 |
| `lexicon-meta.json` | **7.773 từ tổng** | **95,8% có nghĩa Việt (`7.448`)** · **95,9% có US IPA & CMU Stress (`7.451`)** · **2.482 ví dụ Tatoeba** · **718 NGSL-Spoken** |
| `phrasal-verbs.json` | **360 cụm** | Chia theo **10 tiểu từ không gian** (`up, out, off, on, down, in, over, through, back, away`), có IPA Mỹ & nghĩa Việt |
| `readings-science-a2b1.json` | **15 bài** | Khoa học Đời sống A2–B1 (1.782 từ, **949 token gắn sẵn `vocabId`** + 18 câu đọc hiểu) |
| `readings-science-b1b2.json` | **15 bài** | Khoa học Đời sống B1+–B2 (1.937 từ, **1.023 token gắn sẵn `vocabId`** + 15 câu đọc hiểu) |

### 1.3. Tầng Nội Dung Biên Soạn Sâu (`src/languages/english/data/` — TypeScript Core)
- **Từ vựng biên soạn sâu (`vocab.ts`, `vocabAdvanced.ts`, `vocabScience.ts`):** **48 mục từ** đủ Collocations, Morphemes, Bẫy tư duy Việt–Anh (`contrastiveNoteVi`) và Cloze.
- **Giáo trình Bài học (`lessons.ts`, `lessonsCluster2.ts`, `lessonsCluster3.ts`):** **12 Unit** (`Unit 01–12`, chia 3 Cụm A2 → B2) kèm Hội thoại, Sơ đồ Trục thời gian SVG và Quiz.
- **Bài đọc Lõi (`readings.ts`, `readingsScience.ts`):** **8 bài** (3 bài Tư duy & Công việc + 5 bài Khoa học Đời sống).
- **Nền tảng Ngữ âm & Gốc từ (`foundations.ts`, `foundationsExpanded.ts`):** **14 Cặp âm Tối thiểu IPA**, **6 Quy luật Connected Speech**, **40 Họ Gốc từ Latin–Hy Lạp**.
- **Bài Thi Tổng Hợp (`checkpointExam.ts`):** **3 Kỳ thi** (`Checkpoint #1`, `Checkpoint #2 · Cổng B1`, `Checkpoint #3 · Cổng B2`).

---

## 2. Kiến Trúc Dữ Liệu 3 Tầng (3-Tier Data Architecture)

```mermaid
flowchart LR
    T1["Tầng 1: Raw Open Corpora\ncorpora/english/\n(12+ tệp chuẩn mở)"] --> ETL["Build-time ETL Scripts\nscripts/build-english-*.mjs"]
    ETL --> T2["Tầng 2: Serving Shards\npublic/data/en/*.json\n+ src/languages/english/data/*.ts"]
    T2 --> Loader["Lazy Loader & Cache\nsrc/languages/english/data/loader.ts\n(Ưu tiên bản biên soạn sâu)"]
    Loader --> UI["Giao diện Học tập\nStudyDesk · Lesson · Reader · Review · Exam"]
    UI <--> T3["Tầng 3: Client Persistence\nlocalStorage: nl:v1:app-state\n(Zod Schema v3 · Cô lập theo lang)"]
```

- **Nguyên tắc thiết kế cốt lõi:**
  1. **Content-as-Data + On-Demand Sharding:** Không nhồi 7.773 từ & 30 bài đọc vào JS bundle chính; chỉ tải đúng phân mảnh cấp độ khi người dùng mở.
  2. **Curated-First Override:** Khi một từ tồn tại ở cả `ENGLISH_VOCAB_MAP` (biên soạn sâu) và `lexicon-*.json`, `loader.ts` tự động hợp nhất và ưu tiên hiển thị bản biên soạn sâu.
  3. **Language-Isolated Persistence:** Toàn bộ tiến độ học, SRS, điểm thi và tốc độ đọc được cô lập theo mã ngôn ngữ (`zh`, `en`, `ko`, `ja`).

---

## 3. Sơ Đồ Thực Thể – Quan Hệ (ERD)

```mermaid
erDiagram
    LANGUAGE ||--o{ VOCAB_ENTRY : contains
    LANGUAGE ||--o{ PHRASAL_VERB : contains
    LANGUAGE ||--o{ ROOT_FAMILY : contains
    LANGUAGE ||--o{ PHONETIC_DRILL : contains
    LANGUAGE ||--o{ LESSON_UNIT : structures
    LANGUAGE ||--o{ GRADED_READING : provides
    LANGUAGE ||--o{ CHECKPOINT_EXAM : evaluates
    LANGUAGE ||--o{ SRS_CARD : isolates

    GRADED_READING ||--|{ READING_PARAGRAPH : has
    GRADED_READING ||--o{ ASSESSMENT_QUESTION : tests
    LESSON_UNIT ||--o{ ASSESSMENT_QUESTION : quizzes
    CHECKPOINT_EXAM ||--o{ ASSESSMENT_QUESTION : assesses

    VOCAB_ENTRY ||--o{ SRS_CARD : tracked_by
    PHRASAL_VERB ||--o{ SRS_CARD : tracked_by
    LESSON_UNIT }o--o{ VOCAB_ENTRY : teaches
    ROOT_FAMILY }o--o{ VOCAB_ENTRY : derives

    USER_ACTIVITY_LOG {
        string activityDate PK
        int actionCount
    }
```

---

## 4. Từ Điển Dữ Liệu Chi Tiết & Thiết Kế Bảng SQL (SQLite / PostgreSQL Blueprint)

### 4.1. Bảng `vocab_entries` (Ánh xạ `lexicon-*.json` ↔ `EnglishVocabEntry`)
| Cột SQL / Trường TS | Key JSON Shard | Kiểu dữ liệu | Ràng buộc & Mô tả |
| :--- | :---: | :--- | :--- |
| `id` | `id` | `TEXT PK` | Khóa định danh (`en_*` hoặc `en_lex_*`) |
| `language_code` | — | `TEXT NOT NULL` | `'en'` (FK → `languages.code`) |
| `word` | `w` | `TEXT NOT NULL` | Từ gốc chuẩn hóa |
| `level_code` | `lvl` | `TEXT NOT NULL` | `'A1' \| 'A2' \| 'B1' \| 'B2' \| 'C1'` |
| `part_of_speech` | `pos` | `TEXT NOT NULL` | Từ loại (`Noun`, `Verb`, `Adjective`...) |
| `ipa_us` | `us` | `TEXT` | Phiên âm Mỹ (`ipa-dict en-US`) |
| `ipa_uk` | `uk` | `TEXT` | Phiên âm Anh (`ipa-dict en-GB`) |
| `syllables_json` | `syl` | `JSONB NOT NULL` | Mảng âm tiết kèm vị trí trọng âm `[[text, 0\|1]]` |
| `meaning_vi` | `vi` | `TEXT` | Nghĩa tiếng Việt (`viwiktionary` hoặc biên soạn sâu) |
| `example_en` / `example_vi` | `ex` | `TEXT / TEXT` | Cặp câu ví dụ song ngữ (`[en, vi]` từ Tatoeba) |
| `word_family_json` | `fam` | `JSONB` | Họ từ liên quan |
| `ngsl_rank` | `ngsl` | `INTEGER` | Thứ hạng trong NGSL 2.800 từ lõi |
| `nawl_rank` | `nawl` | `INTEGER` | Thứ hạng trong NAWL 960 từ học thuật |
| `ngsl_spoken_rank` | `sp` | `INTEGER` | Thứ hạng trong NGSL-Spoken 721 từ lõi nói |
| `source_type` | — | `TEXT NOT NULL` | `'curated'` hoặc `'lexicon'` |

**Index đề xuất:** `CREATE INDEX idx_vocab_cefr_word ON vocab_entries(language_code, level_code, word);` và `CREATE INDEX idx_vocab_ngsl_spoken ON vocab_entries(ngsl_spoken_rank) WHERE ngsl_spoken_rank IS NOT NULL;`.

### 4.2. Bảng `phrasal_verbs` (Ánh xạ `phrasal-verbs.json`)
- `id` (`TEXT PK`, `en_pv_*`), `phrase` (`w`), `particle` (`p`: `up|out|off|on|down|in|over|through|back|away`), `ipa_us` (`us`), `meaning_vi` (`vi`), `definition_en` (`def`), `example_en` (`ex`), `synonyms_json` (`syn`).

### 4.3. Bảng `graded_readings` & `reading_paragraphs` (Ánh xạ `readings-science-*.json`)
- **`graded_readings`:** `id` (`TEXT PK`), `code`, `level_code`, `title_en`, `title_vi`, `topic`, `estimated_minutes`, `word_count`, `known_coverage_pct`, `recommended_after`, `intro_vi`.
- **`reading_paragraphs`:** `id` (`TEXT PK`), `reading_id` (`FK`), `sort_order`, `full_text`, `translation_vi`, `segments_json` (mảng token `{ text, ipa?, vocabId?, isCollocation?, isPunctuation? }`).

### 4.4. Bảng `srs_cards` & `user_progress` (Ánh xạ `localStorage` `nl:v1:app-state`, Schema v3)
- **`srs_cards`:** `id` (`TEXT PK`), `language_code` (`en|zh|ko|ja`), `vocab_id` (`TEXT NOT NULL`), `state` (`new|learning|review|relearning|mastered`), `ease_factor` (`1.3..3.5`), `interval_days`, `repetitions`, `lapses`, `is_leech`, `due_date` (`YYYY-MM-DD`), `last_reviewed_at`.
  - **Index:** `CREATE INDEX idx_srs_lang_due ON srs_cards(language_code, due_date);`
- **`completed_lessons` / `quiz_scores` / `read_readings`:** Lưu `lesson_id` hoặc `reading_id`, điểm cao nhất (`0–100`), và tốc độ đọc tốt nhất (`WPM`).
- **`activity_by_date`:** Bảng đếm số hoạt động theo ngày (`YYYY-MM-DD`) phục vụ biểu đồ 84 ngày trên `StudyDesk`.

---

## 5. Quy Ước Định Danh (`id` Namespace) & Kiểm Định Toàn Vẹn

| Loại thực thể | Quy ước tiền tố `id` | Ví dụ thực tế |
| :--- | :--- | :--- |
| Từ vựng biên soạn sâu | `en_<slug>` | `en_lucid`, `en_make_decision` |
| Từ vựng CEFR Shard | `en_lex_<slug>` | `en_lex_water`, `en_lex_abandon` |
| Cụm động từ (Phrasal Verb) | `en_pv_<slug>` | `en_pv_figure_out`, `en_pv_put_off` |
| Bài học (Lesson Unit) | `en-<level>-u<order>` | `en-b1-u1`, `en-a2-u5`, `en-b2-u9` |
| Bài đọc (Graded Reading) | `en-sci-<slug>` / `en-r<n>-<slug>` | `en-sci-sky`, `en-sci-rainbow` |
| Kỳ thi Tổng hợp | `en-checkpoint-<n>` | `en-checkpoint-1`, `en-checkpoint-2`, `en-checkpoint-3` |
| Ngữ âm & Gốc từ | `mp_*` / `cs_*` / `root_*` | `mp_i_long_short`, `cs_schwa`, `root_bio` |

Mọi thay đổi dữ liệu đều được kiểm định tự động trong [lexicon.loader.test.ts](file:///d:/2_CA_NHAN/10_DU_AN/Internal_Web/New%20Language/tests/lexicon.loader.test.ts): không trùng `id`, 100% `vocabId` trong bài đọc/bài học/bài thi phải trỏ tới mục từ hợp lệ, và 100% `correctIndex` nằm trong phạm vi `options.length`.

---

## 6. Lộ Trình Nâng Cấp Hạ Tầng CSDL Khi Mở Rộng

1. **Giai đoạn hiện tại (Static JSON Shards + `localStorage`):** Phù hợp tối đa tới **~20.000 từ & 200 bài đọc**; chạy miễn phí 100% trên GitHub Pages và LAN `:3003`, tải tức thì theo cấp độ.
2. **Giai đoạn mở rộng (SQLite trong `server.mjs`):** Khi bổ sung tính năng **người dùng tự nạp bài đọc/audio (BYOC)** hoặc **lưu lịch sử làm bài đa thiết bị**, chuyển Tầng 2–3 sang **SQLite (`better-sqlite3` hoặc `node:sqlite`)** qua REST API trên `server.mjs`, giữ nguyên schema bảng ở Mục 4.
