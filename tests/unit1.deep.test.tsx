import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AppRoutes } from '@app/App';
import { useAppStore } from '@core/stores/useAppStore';
import { createDefaultAppData } from '@core/repositories/localStorageRepo';
import { speechService } from '@core/speech/speechService';
import { ENGLISH_LESSONS } from '@langs/english/data/lessons';
import { ENGLISH_LECTURE_NOTES } from '@langs/english/data/lessonLectures';

function resetEnglishStore() {
  const data = createDefaultAppData('2026-12-03');
  data.activeLang = 'en';
  document.documentElement.setAttribute('data-lang', 'en');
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

describe('English Unit 01 Deep Blueprint & Multi-Modal Practice Lab', () => {
  beforeEach(() => {
    resetEnglishStore();
  });

  it('supports Blind Listening toggle and Quick Listening Check in Step 1', async () => {
    render(
      <MemoryRouter initialEntries={['/lessons?unit=en-b1-u1']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText(/Bối cảnh & Mục tiêu Nghe/i)).toBeInTheDocument();

    // Toggle Blind Listening ON
    const blindBtn = screen.getByRole('button', { name: /Nghe mù/i });
    fireEvent.click(blindBtn);
    await waitFor(() => {
      expect(screen.getByText(/Chế độ Nghe mù đang bật/i)).toBeInTheDocument();
      expect(screen.getByText(/Lượt thoại 01 đang ẩn chữ/i)).toBeInTheDocument();
    });

    // Answer Quick Listening Check incorrectly first, then Retry ("Thử lại") and answer correctly
    fireEvent.click(
      screen.getByRole('button', {
        name: /Vì David tự ra quyết định sản phẩm một mình/i,
      })
    );
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Thử lại/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Thử lại/i }));
    fireEvent.click(
      screen.getByRole('button', {
        name: /Vì hai kỹ sư chủ động viết bản tóm tắt ngắn gọn thay vì họp dài/i,
      })
    );
    await waitFor(() => {
      expect(screen.getByText(/took the initiative to write concise notes/i)).toBeInTheDocument();
    });

    // Reveal text back
    fireEvent.click(screen.getByRole('button', { name: /Mở toàn bộ lời thoại/i }));
    await waitFor(() => {
      expect(screen.queryByText(/Chế độ Nghe mù đang bật/i)).not.toBeInTheDocument();
    });
  });

  it('renders Collocation Matrix & Pronunciation Coaching in Step 2 and Deep Chapters + 10 Van Cau Hoi Vi Sao in Step 3', async () => {
    render(
      <MemoryRouter initialEntries={['/lessons?unit=en-b1-u1']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Step 2
    fireEvent.click(screen.getByRole('tab', { name: /Cụm từ & Gốc/i }));
    await waitFor(() => {
      expect(screen.getByText(/Ma Trận Collocation Tự Nhiên/i)).toBeInTheDocument();
      expect(screen.getByText(/Luyện Phát Âm, Trọng Âm & Nối Âm Bản Xứ/i)).toBeInTheDocument();
      expect(screen.getByText(/make_a de-CI-sion/i)).toBeInTheDocument();
    });

    // Step 3
    fireEvent.click(screen.getByRole('tab', { name: /Trục thời gian/i }));
    await waitFor(() => {
      expect(screen.getByText(/Mục tiêu Đầu ra Bài học/i)).toBeInTheDocument();
      expect(screen.getByText(/CHƯƠNG 01/i)).toBeInTheDocument();
      expect(screen.getByText(/CHƯƠNG 02/i)).toBeInTheDocument();
      expect(screen.getByText(/CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO/i)).toBeInTheDocument();
      expect(
        screen.getByText(/Why do small daily habits rewire the brain faster than rare marathon sessions/i)
      ).toBeInTheDocument();
    });

    // Switching to Unit 02 (without deep optional fields) resets cleanly without crashing
    fireEvent.click(screen.getByRole('button', { name: /UNIT 02/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Kết nối Quá khứ với Hiện tại/i })
      ).toBeInTheDocument();
    });
  });

  it('runs Listening Cloze, Error Spotting, Guided Speaking Checklist, and 6-question Quiz completion in Step 4', async () => {
    render(
      <MemoryRouter initialEntries={['/lessons?unit=en-b1-u1']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('tab', { name: /Thực hành/i }));

    // 1. Listening Cloze: answer item 1 correctly and verify score updates to 1/3
    fireEvent.click(screen.getByRole('button', { name: 'make product decisions' }));
    expect(screen.getByText(/Phần 1 · Nghe hiểu & Chép cụm từ \(1\/3\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Chính xác! Đáp án:/i)).toBeInTheDocument();

    // 2. Error Spotting: tap a valid segment first (retry prompt), then tap the buggy segment
    fireEvent.click(screen.getByRole('button', { name: 'Before we' }));
    expect(screen.getByText(/đã đúng ngữ pháp rồi/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'do a decision,' }));
    expect(screen.getByText(/Bắt trúng lỗi! Đổi thành:/i)).toBeInTheDocument();
    expect(screen.getByText(/Phần 2 · Soi lỗi Người Việt & Sửa câu \(1\/3\)/i)).toBeInTheDocument();

    // 3. Guided Speaking Lab: toggle phrase checkbox & reveal Band B1+/B2 model answer
    const phraseCheckbox = screen.getByRole('checkbox', { name: 'make a decision' });
    fireEvent.click(phraseCheckbox);
    expect(phraseCheckbox).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText(/Đã dùng 1\/5 cụm/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Xem & Nghe bài nói mẫu Band B1\+\/B2/i }));
    expect(screen.getByText(/BÀI NÓI MẪU THAM KHẢO/i)).toBeInTheDocument();

    // 4. Verify Phần 4 Speaking Lab is numbered cleanly and state persists across Step 4 -> Step 3 -> Step 4
    expect(screen.getByText(/Phần 4 · Thử Thách Nói Ứng Dụng \(60s\)/i)).toBeInTheDocument();
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const stopSpy = vi.spyOn(speechService, 'stop');

    fireEvent.click(screen.getByRole('tab', { name: /Trục thời gian/i }));
    expect(scrollSpy).toHaveBeenCalledWith(0, 0);
    expect(stopSpy).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('tab', { name: /Thực hành/i }));
    expect(screen.getByText(/Phần 1 · Nghe hiểu & Chép cụm từ \(1\/3\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Phần 2 · Soi lỗi Người Việt & Sửa câu \(1\/3\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Đã dùng 1\/5 cụm/i)).toBeInTheDocument();

    scrollSpy.mockRestore();
    stopSpy.mockRestore();

    // 5. Active Recall Quiz (6 questions): submit disabled until all 6 answered
    const submitBtn = screen.getByRole('button', { name: /Nộp bài kiểm chứng \(0\/6\)/i });
    expect(submitBtn).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'make a decision' }));
    fireEvent.click(screen.getByRole('button', { name: 'am working' }));
    fireEvent.click(screen.getByRole('button', { name: 'I know everyone prefers shorter meetings.' }));
    fireEvent.click(screen.getByRole('button', { name: 'Nhìn, quan sát' }));
    fireEvent.click(screen.getByRole('button', { name: 'builds' }));
    fireEvent.click(screen.getByRole('button', { name: 'take the initiative' }));

    const readyBtn = screen.getByRole('button', { name: /Nộp bài kiểm chứng \(6\/6\)/i });
    expect(readyBtn).not.toBeDisabled();
    fireEvent.click(readyBtn);

    expect(screen.getByText(/Kết quả Trắc nghiệm: 6\/6 câu đúng \(100%\)/i)).toBeInTheDocument();
    expect(useAppStore.getState().data.completedLessonsByLang.en).toContain('en-b1-u1');
  }, 15000);

  it('distributes multiple-choice correct answer indices across Unit 01 (never all index 0)', () => {
    const unit1 = ENGLISH_LESSONS.find((l) => l.id === 'en-b1-u1')!;
    const lecture1 = ENGLISH_LECTURE_NOTES['en-b1-u1'];

    const quizIndices = new Set(unit1.quiz.map((q) => q.correctIndex));
    expect(quizIndices.size).toBeGreaterThanOrEqual(3);

    const clozeIndices = new Set(
      lecture1.practiceLab!.listeningCloze.map((item) => item.options.indexOf(item.answer))
    );
    expect(clozeIndices.size).toBeGreaterThanOrEqual(2);
    expect(clozeIndices.has(-1)).toBe(false);

    expect(lecture1.listeningCheck!.correctIndex).not.toBe(0);
  });
});
