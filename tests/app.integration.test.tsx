import { describe, expect, it, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AppRoutes } from '@app/App';
import { useAppStore } from '@core/stores/useAppStore';
import { createDefaultAppData } from '@core/repositories/localStorageRepo';
import type { LanguageCode } from '@core/domain/types';

function resetStore(activeLang: LanguageCode = 'zh') {
  const data = createDefaultAppData('2026-11-30');
  data.activeLang = activeLang;
  document.documentElement.setAttribute('data-lang', activeLang);
  useAppStore.setState({
    initialized: true,
    data,
    inspectedVocabId: null,
    zenMode: false,
    shortcutsOpen: false,
    storageWarning: null,
    speechFallbackNotice: null,
    toast: null,
  });
}

describe('New Language Bilingual MVP Integration Flows (ZH + EN)', () => {
  beforeEach(() => {
    resetStore('zh');
  });

  it('switches to Coming Soon language (Japanese) with dynamic accent and preserves Chinese state on return', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const initialZhCount = useAppStore.getState().data.srsByLang.zh.length;
    expect(document.documentElement.getAttribute('data-lang')).toBe('zh');

    const switcherButtons = screen.getAllByRole('button', { name: /Chọn ngôn ngữ học/i });
    fireEvent.click(switcherButtons[0]);

    const jpOption = screen.getByRole('option', { name: /Tiếng Nhật/i });
    fireEvent.click(jpOption);

    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-lang')).toBe('ja');
      expect(screen.getByText(/Giai đoạn 4 · Đang biên soạn học liệu/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Quay lại Bàn học Tiếng Trung/i }));

    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-lang')).toBe('zh');
      expect(useAppStore.getState().data.srsByLang.zh.length).toBe(initialZhCount);
    });
  });

  it('toggles Pinyin and Tone Colors independently in Chinese Graded Reader and saves inspected word idempotently to SRS', async () => {
    render(
      <MemoryRouter initialEntries={['/reader']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const pinyinBtn = screen.getByRole('button', { name: /Pinyin/i });
    const toneBtn = screen.getByRole('button', { name: /Thanh điệu/i });

    expect(pinyinBtn).toHaveAttribute('aria-pressed', 'true');
    expect(toneBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(pinyinBtn);
    fireEvent.click(toneBtn);

    expect(useAppStore.getState().data.prefsByLang.zh.showPinyin).toBe(false);
    expect(useAppStore.getState().data.prefsByLang.zh.showToneColors).toBe(true);

    const vocabButton = screen.getByRole('button', { name: /Tra cứu từ 越南/i });
    fireEvent.click(vocabButton);

    await waitFor(() => {
      expect(screen.getByText(/Hán-Việt · VIỆT NAM/i)).toBeInTheDocument();
    });

    const countBefore = useAppStore.getState().data.srsByLang.zh.length;
    fireEvent.click(screen.getByRole('button', { name: /Lưu vào Ôn tập SRS/i }));
    expect(useAppStore.getState().data.srsByLang.zh.length).toBe(countBefore + 1);

    fireEvent.click(screen.getByRole('button', { name: /Đã lưu trong hàng đợi SRS/i }));
    expect(useAppStore.getState().data.srsByLang.zh.length).toBe(countBefore + 1);
  });

  it('activates English track (Oxford Slate) with independent IPA/Collocation controls and strict SRS isolation from Chinese', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const switcherButtons = screen.getAllByRole('button', { name: /Chọn ngôn ngữ học/i });
    fireEvent.click(switcherButtons[0]);
    fireEvent.click(screen.getByRole('option', { name: /Tiếng Anh/i }));

    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-lang')).toBe('en');
      expect(screen.getByText(/Từ trong ngày/i)).toBeInTheDocument();
      expect(screen.getByText(/Phiên Học Dẫn Dắt Hôm Nay/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Giải phẫu →/i })).toBeInTheDocument();
    });

    // Navigate to English Editorial Reader
    fireEvent.click(screen.getAllByRole('link', { name: /Phòng đọc/i })[0]);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /The Quiet Power of a Morning Routine/i })
      ).toBeInTheDocument();
    });

    // Toggle IPA ON and Collocations OFF independently
    const ipaBtn = screen.getByRole('button', { name: /^IPA/i });
    const colBtn = screen.getByRole('button', { name: /Cụm từ/i });
    expect(ipaBtn).toHaveAttribute('aria-pressed', 'false');
    expect(colBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(ipaBtn);
    fireEvent.click(colBtn);
    expect(useAppStore.getState().data.prefsByLang.en.showPinyin).toBe(true);
    expect(useAppStore.getState().data.prefsByLang.en.showToneColors).toBe(false);

    // Click "morning routine" -> opens English Linguistic Inspector
    fireEvent.click(screen.getByRole('button', { name: /Tra cứu từ tiếng Anh morning routine/i }));
    await waitFor(() => {
      expect(screen.getByText(/Giải phẫu Tiếng Anh/i)).toBeInTheDocument();
      expect(screen.getByText('Nếp sinh hoạt buổi sáng')).toBeInTheDocument();
    });

    // Save to English SRS and verify Chinese SRS count is untouched
    const zhBefore = useAppStore.getState().data.srsByLang.zh.length;
    const enBefore = useAppStore.getState().data.srsByLang.en.length;

    fireEvent.click(screen.getByRole('button', { name: /Lưu vào Ôn tập SRS/i }));
    expect(useAppStore.getState().data.srsByLang.en.length).toBe(enBefore + 1);
    expect(useAppStore.getState().data.srsByLang.zh.length).toBe(zhBefore);

    // Idempotent duplicate guard on English SRS
    fireEvent.click(screen.getByRole('button', { name: /Đã lưu trong hàng đợi SRS/i }));
    expect(useAppStore.getState().data.srsByLang.en.length).toBe(enBefore + 1);
  });

  it('renders English Unit 02 Timeline Aspect SVG diagrams for Past Simple vs Present Perfect', async () => {
    resetStore('en');
    render(
      <MemoryRouter initialEntries={['/lessons?unit=en-b1-u2']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /Kết nối Quá khứ với Hiện tại/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Trục thời gian/i }));

    await waitFor(() => {
      expect(screen.getByText(/ĐÃ KHÉP LẠI/i)).toBeInTheDocument();
      expect(screen.getByText(/CẦU NỐI ĐẾN HIỆN TẠI/i)).toBeInTheDocument();
    });
  });

  it('unlocks English Unit 03 (Conditional SVG) & Unit 04 (Certainty Scale SVG), switches US/UK accent, and batch-saves unit vocab to SRS', async () => {
    resetStore('en');
    render(
      <MemoryRouter initialEntries={['/lessons?unit=en-b2-u3']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /Câu Điều kiện & Sắc thái Giả định/i })
    ).toBeInTheDocument();

    // Switch US -> UK accent in toolbar
    const accentBtn = screen.getByRole('button', { name: /Đổi giọng đọc Tiếng Anh/i });
    expect(accentBtn).toHaveTextContent('US');
    fireEvent.click(accentBtn);
    expect(useAppStore.getState().data.prefsByLang.en.englishAccent).toBe('en-GB');

    // Step 2: Batch-save all Unit 03 vocabulary to SRS idempotently
    fireEvent.click(screen.getByRole('tab', { name: /Cụm từ & Gốc/i }));
    const enBefore = useAppStore.getState().data.srsByLang.en.length;
    fireEvent.click(screen.getByRole('button', { name: /Lưu cả bài vào SRS/i }));
    const enAfterFirst = useAppStore.getState().data.srsByLang.en.length;
    expect(enAfterFirst).toBe(enBefore + 6);

    // Repeating batch-save must add 0 duplicates
    fireEvent.click(screen.getByRole('button', { name: /Lưu cả bài vào SRS/i }));
    expect(useAppStore.getState().data.srsByLang.en.length).toBe(enAfterFirst);

    // Step 3: Branching Conditional SVG
    fireEvent.click(screen.getByRole('tab', { name: /Trục thời gian/i }));
    await waitFor(() => {
      expect(screen.getByText(/TYPE 1 · THỰC TẾ/i)).toBeInTheDocument();
      expect(screen.getByText(/TYPE 2 · GIẢ ĐỊNH/i)).toBeInTheDocument();
    });

    // Switch to Unit 04 and verify Hedging Certainty Scale SVG
    fireEvent.click(screen.getByRole('button', { name: /UNIT 04/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Văn phong Học thuật & Phản biện Lịch sự/i })
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('tab', { name: /Trục thời gian/i }));
    await waitFor(() => {
      expect(screen.getByText('might / could')).toBeInTheDocument();
      expect(screen.getByText('arguably')).toBeInTheDocument();
    });
  });

  it('supports Minimal Pair Ear-Training (A/B) mode in English Foundations', async () => {
    resetStore('en');
    render(
      <MemoryRouter initialEntries={['/foundations']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Luyện tai mù/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Phát từ cần phân biệt/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /ship/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Cặp âm tiếp theo/i })).toBeInTheDocument();
      expect(screen.getByText(/Chính xác:/i)).toBeInTheDocument();
    });
  });

  it('completes Checkpoint Exam #1, renders 4-skill Diagnostic Report, and pushes missed vocab to SRS', async () => {
    resetStore('en');
    render(
      <MemoryRouter initialEntries={['/exam']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /Bài Thi Tổng Hợp Chặng A2 → B2/i })
    ).toBeInTheDocument();

    // Answer Part 1 Q1 correctly, leave others unanswered to verify diagnostic missed-vocab push
    fireEvent.click(screen.getByRole('button', { name: /Tinh gọn quy trình onboarding giảm 40% ma sát/i }));

    // Jump to Part 4 Speaking & Rubric and submit exam
    fireEvent.click(screen.getByRole('tab', { name: /Nói & Rubric/i }));
    const rubricCheckboxes = screen.getAllByRole('checkbox');
    fireEvent.click(rubricCheckboxes[0]);
    fireEvent.click(rubricCheckboxes[1]);

    fireEvent.click(screen.getByRole('button', { name: /Nộp Bài Thi & Xem Chẩn Đoán/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Báo cáo Chẩn đoán 4 Kỹ năng/i)).toBeInTheDocument();
      expect(screen.getByText(/Truy vết theo từng Bài học/i)).toBeInTheDocument();
    });

    const pushBtn = screen.getByRole('button', { name: /Đẩy \d+ từ sai vào SRS/i });
    const enBefore = useAppStore.getState().data.srsByLang.en.length;
    fireEvent.click(pushBtn);
    expect(useAppStore.getState().data.srsByLang.en.length).toBeGreaterThan(enBefore);
  });

  it('supports 3-mode English SRS (Collocation Cloze) and Deck/Leech Explorer', async () => {
    resetStore('en');
    render(
      <MemoryRouter initialEntries={['/review']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Switch to Collocation Cloze mode and submit typed answer for first card ("lucid")
    fireEvent.click(screen.getByRole('radio', { name: /Điền cụm Cloze/i }));
    const input = screen.getByLabelText(/Nhập cụm từ còn thiếu/i);
    fireEvent.change(input, { target: { value: 'lucid' } });
    fireEvent.click(screen.getByRole('button', { name: /Kiểm tra/i }));

    await waitFor(() => {
      expect(screen.getByText(/Chính xác! Bạn đã gõ đúng "lucid"/i)).toBeInTheDocument();
    });

    // Switch to Deck Explorer and filter
    fireEvent.click(screen.getByRole('button', { name: /Kho thẻ SRS/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Hay quên · Leech/i })).toBeInTheDocument();
      expect(screen.getByText('make a decision')).toBeInTheDocument();
    });
  });

  it('renders Read & Retell 60s speaking prompt in English Editorial Reader', async () => {
    resetStore('en');
    render(
      <MemoryRouter initialEntries={['/reader']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByLabelText(/Luyện nói Read and Retell/i)).toBeInTheDocument();
    expect(screen.getByText('00:60')).toBeInTheDocument();
  });

  it('filters Everyday Science (10 Van Cau Hoi Vi Sao) readings, inspects science vocab, and toggles Blind Listening mode', async () => {
    resetStore('en');
    render(
      <MemoryRouter initialEntries={['/reader']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Filter to Everyday Science collection (5 readings)
    fireEvent.click(screen.getByRole('button', { name: /Khoa học Đời sống/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Why Is the Sky Blue/i })
      ).toBeInTheDocument();
    });

    // Click science word "wavelength" -> opens Inspector with Greek/English breakdown
    fireEvent.click(screen.getByRole('button', { name: /Tra cứu từ tiếng Anh wavelength/i }));
    await waitFor(() => {
      expect(
        screen.getByText('Bước sóng (cũng dùng nghĩa bóng: cùng tần số suy nghĩ)')
      ).toBeInTheDocument();
    });

    // Toggle Blind Listening mode ON -> hides text and shows Listening Studio prompt
    fireEvent.click(screen.getByRole('button', { name: /Nghe trước/i }));
    await waitFor(() => {
      expect(screen.getByText(/Chế độ Luyện Nghe Chủ Động/i)).toBeInTheDocument();
    });

    // Reveal text back
    fireEvent.click(screen.getByRole('button', { name: /Hiện văn bản để đọc/i }));
    await waitFor(() => {
      expect(screen.queryByText(/Chế độ Luyện Nghe Chủ Động/i)).not.toBeInTheDocument();
    });
  });
});
