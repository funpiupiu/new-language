import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AppRoutes } from '@app/App';
import { useAppStore } from '@core/stores/useAppStore';
import { createDefaultAppData } from '@core/repositories/localStorageRepo';
import { ENGLISH_LESSONS } from '@langs/english/data/lessons';
import { ENGLISH_LECTURE_NOTES } from '@langs/english/data/lessonLectures';
import { ENGLISH_SENTENCE_BUILDERS } from '@langs/english/data/sentenceBuilders';
import { ENGLISH_CHECKPOINT_EXAMS } from '@langs/english/data/checkpointExam';

function resetEnglishStore() {
  const data = createDefaultAppData('2026-12-03');
  data.activeLang = 'en';
  data.prefsByLang.en.englishAccent = 'en-GB';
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

describe('English 12-Unit Flagship Quality Gates & Reader UX', () => {
  beforeEach(() => {
    resetEnglishStore();
  });

  it('ships complete flagship deep blueprint across ALL 12 English units', () => {
    expect(ENGLISH_LESSONS.length).toBe(12);

    for (const unit of ENGLISH_LESSONS) {
      const lecture = ENGLISH_LECTURE_NOTES[unit.id];
      expect(lecture, `Missing lecture for ${unit.id}`).toBeDefined();

      // Step 1: Scenario brief & Quick Listening Check
      expect(lecture.scenarioBriefVi?.settingVi.length).toBeGreaterThan(20);
      expect(lecture.scenarioBriefVi?.listenGoalVi.length).toBeGreaterThan(20);
      expect(lecture.listeningCheck).toBeDefined();
      expect(lecture.listeningCheck!.options.length).toBeGreaterThanOrEqual(4);
      expect(lecture.listeningCheck!.correctIndex).toBeGreaterThanOrEqual(0);
      expect(lecture.listeningCheck!.correctIndex).toBeLessThan(lecture.listeningCheck!.options.length);

      // Step 2: Collocation Matrix & Pronunciation Coaching
      expect(lecture.collocationMatrix?.length).toBeGreaterThanOrEqual(4);
      expect(lecture.pronunciationCoaching?.length).toBeGreaterThanOrEqual(3);

      // Step 3: Deep Lecture Chapters including 10 Van Cau Hoi Vi Sao
      expect(lecture.lectureChapters?.length).toBeGreaterThanOrEqual(3);
      expect(lecture.lectureChapters?.some((c) => Boolean(c.scienceSpotlight))).toBe(true);

      // Step 4: Multi-modal Practice Lab (Listening Cloze, Error Spotting, Guided Speaking)
      const lab = lecture.practiceLab;
      expect(lab, `Missing practiceLab for ${unit.id}`).toBeDefined();
      expect(lab!.listeningCloze.length).toBeGreaterThanOrEqual(3);
      expect(lab!.errorSpotting.length).toBeGreaterThanOrEqual(3);
      expect(lab!.speakingGuide.stepsVi.length).toBeGreaterThanOrEqual(3);
      expect(lab!.speakingGuide.modelAnswerEn.length).toBeGreaterThan(80);

      // Verify Listening Cloze answers exist inside options and are not all index 0
      const clozePositions = new Set<number>();
      for (const item of lab!.listeningCloze) {
        const pos = item.options.indexOf(item.answer);
        expect(pos, `${unit.id} ${item.id} answer missing from options`).toBeGreaterThanOrEqual(0);
        clozePositions.add(pos);
      }
      expect(clozePositions.size, `${unit.id} listeningCloze answers not distributed`).toBeGreaterThanOrEqual(2);

      // Verify Error Spotting indices are valid
      for (const err of lab!.errorSpotting) {
        expect(err.errorIndex).toBeGreaterThanOrEqual(0);
        expect(err.errorIndex).toBeLessThan(err.segments.length);
      }
    }
  });

  it('distributes quiz correctIndex across Units 01-12 (no unit stuck at all index 0)', () => {
    for (const unit of ENGLISH_LESSONS) {
      const indices = new Set(unit.quiz.map((q) => q.correctIndex));
      expect(indices.size, `${unit.id} quiz answers are all the same index`).toBeGreaterThanOrEqual(2);
      for (const q of unit.quiz) {
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
    }
  });

  it('supports Read-Along Shadowing, empty search state reset, and Prev/Next article navigation in English Reader', async () => {
    render(
      <MemoryRouter initialEntries={['/reader']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('button', { name: /Đọc đuổi từng đoạn/i })).toBeInTheDocument();

    // Search for non-existent keyword -> shows empty state with reset button
    const searchInput = screen.getByLabelText(/Tìm bài đọc Tiếng Anh/i);
    fireEvent.change(searchInput, { target: { value: 'zzzz-no-such-article' } });
    await waitFor(() => {
      expect(screen.getByText(/Không tìm thấy bài đọc nào khớp/i)).toBeInTheDocument();
    });

    // Click reset filters -> restores articles
    fireEvent.click(screen.getByRole('button', { name: /Xóa bộ lọc/i }));
    await waitFor(() => {
      expect(screen.queryByText(/Không tìm thấy bài đọc nào khớp/i)).not.toBeInTheDocument();
    });

    // Next article button works cleanly
    const nextBtn = screen.getByRole('button', { name: /Bài tiếp/i });
    fireEvent.click(nextBtn);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Bài trước/i })).toBeInTheDocument();
    });
  });

  it('ships valid, non-trivially shuffled Sentence Builder drills across ALL 12 units', () => {
    for (const unit of ENGLISH_LESSONS) {
      const drills = ENGLISH_SENTENCE_BUILDERS[unit.id];
      expect(drills, `Missing sentenceBuilder drills for ${unit.id}`).toBeDefined();
      expect(drills.length).toBeGreaterThanOrEqual(2);

      for (const drill of drills) {
        expect(drill.chunks.length).toBeGreaterThanOrEqual(4);
        expect(drill.shuffledChunks.length).toBe(drill.chunks.length);
        // Must be an exact multiset match
        expect([...drill.shuffledChunks].sort()).toEqual([...drill.chunks].sort());
        // Must not already be in solved order
        expect(drill.shuffledChunks.join(' ')).not.toBe(drill.chunks.join(' '));
      }
    }
  });

  it('distributes correctIndex evenly across ALL 3 Checkpoint Exams (no index-0 bias)', () => {
    expect(ENGLISH_CHECKPOINT_EXAMS.length).toBe(3);

    for (const exam of ENGLISH_CHECKPOINT_EXAMS) {
      const allQs = [
        ...exam.listening.questions,
        ...exam.reading.questions,
        ...exam.useOfEnglish.questions,
      ];
      const usedIndices = new Set<number>();
      for (const q of allQs) {
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        usedIndices.add(q.correctIndex);
      }
      expect(usedIndices.size, `${exam.id} answers lack index distribution`).toBeGreaterThanOrEqual(3);
    }
  });

  it('supports interactive Sentence Builder, 3-cluster roadmap switching, next-unit progression, and ?exam= deep-linking', async () => {
    render(
      <MemoryRouter initialEntries={['/lessons?unit=en-b1-u1']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Step 3: Interactive Sentence Builder
    fireEvent.click(screen.getByRole('tab', { name: /Trục thời gian/i }));
    await waitFor(() => {
      expect(screen.getByText(/Thực hành Ghép Câu Chuẩn Bản Xứ \(0\/2\)/i)).toBeInTheDocument();
    });

    // Assemble drill 1 in exact target order
    const drill1 = ENGLISH_SENTENCE_BUILDERS['en-b1-u1'][0];
    for (const chunk of drill1.chunks) {
      fireEvent.click(screen.getByRole('button', { name: chunk }));
    }
    const checkButtons = screen.getAllByRole('button', { name: /Kiểm tra câu/i });
    fireEvent.click(checkButtons[0]);
    await waitFor(() => {
      expect(screen.getByText(/Thực hành Ghép Câu Chuẩn Bản Xứ \(1\/2\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Chuẩn xác! Nghe lại và đọc nhẩm theo nhịp câu:/i)).toBeInTheDocument();
    });

    // Step 4: Roadmap Progression Footer -> click "Học tiếp Unit 02"
    fireEvent.click(screen.getByRole('tab', { name: /Thực hành/i }));
    fireEvent.click(screen.getByRole('button', { name: /Học tiếp Unit 02/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Kết nối Quá khứ với Hiện tại/i })
      ).toBeInTheDocument();
    });

    // Switch to Chặng 2 via Cluster Switcher -> loads Unit 05 and binds Checkpoint #2 banner
    fireEvent.click(screen.getByRole('button', { name: /Chặng 2/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Vật lý Đời thường & Quy luật Tự nhiên/i })
      ).toBeInTheDocument();
      expect(screen.getByText(/Bài Thi Tổng Hợp #2/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Vào Bài Thi #2/i })).toBeInTheDocument();
    });
  });

  it('deep-links directly to Checkpoint Exam #3 via /exam?exam=en-checkpoint-3, formats 90s timer, numbers MCQs sequentially, and shows Unit 09-12 trace', async () => {
    render(
      <MemoryRouter initialEntries={['/exam?exam=en-checkpoint-3']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /Bài Thi Cổng Lên Trình B2/i })
    ).toBeInTheDocument();

    // Part 2 should start at CÂU 04 (after 3 listening questions), not CÂU 05
    fireEvent.click(screen.getByRole('tab', { name: /Đọc luận/i }));
    await waitFor(() => {
      expect(screen.getByText('CÂU 04')).toBeInTheDocument();
      expect(screen.queryByText('CÂU 07')).not.toBeInTheDocument();
    });

    // Part 3 should start at CÂU 07 (after 3 listening + 3 reading), not CÂU 09
    fireEvent.click(screen.getByRole('tab', { name: /Phản xạ Cụm từ/i }));
    await waitFor(() => {
      expect(screen.getByText('CÂU 07')).toBeInTheDocument();
    });

    // Part 4 should show 90s badge and 01:30 timer (never 00:90)
    fireEvent.click(screen.getByRole('tab', { name: /Nói & Rubric/i }));
    await waitFor(() => {
      expect(screen.getByText(/Nhiệm vụ Nói 90 giây/i)).toBeInTheDocument();
      expect(screen.getByText('01:30')).toBeInTheDocument();
      expect(screen.queryByText('00:90')).not.toBeInTheDocument();
    });

    // Submit exam -> Diagnostic Report traces Unit 09–Unit 12, not hardcoded Unit 01–04
    fireEvent.click(screen.getByRole('button', { name: /Nộp Bài Thi & Xem Chẩn Đoán/i }));
    await waitFor(() => {
      expect(screen.getByText(/Truy vết theo từng Bài học \(Unit 09–Unit 12\)/i)).toBeInTheDocument();
    });

    // Switching tab to Checkpoint #1 works cleanly and resets submission state
    fireEvent.click(screen.getByRole('button', { name: /Checkpoint #1/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Bài Thi Tổng Hợp Chặng A2 → B2/i })
      ).toBeInTheDocument();
    });
  });

  it('handles Sentence Builder error paths (wrong order, remove chunk, hint toggle, reveal, reset) and cluster milestone footers', async () => {
    render(
      <MemoryRouter initialEntries={['/lessons?unit=en-b2-u4']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Step 3: Sentence Builder error & recovery paths
    fireEvent.click(screen.getByRole('tab', { name: /Trục thời gian/i }));
    const drill1 = ENGLISH_SENTENCE_BUILDERS['en-b2-u4'][0];

    // Toggle Hint open and verify structure hint text
    const hintButtons = screen.getAllByRole('button', { name: /^Gợi ý$/i });
    fireEvent.click(hintButtons[0]);
    expect(screen.getByText(/Gợi ý cấu trúc:/i)).toBeInTheDocument();

    // Assemble in shuffled (wrong) order
    for (const chunk of drill1.shuffledChunks) {
      fireEvent.click(screen.getByRole('button', { name: chunk }));
    }
    const checkButtons = screen.getAllByRole('button', { name: /Kiểm tra câu/i });
    fireEvent.click(checkButtons[0]);
    await waitFor(() => {
      expect(screen.getByText(/Chưa đúng trật tự hoàn toàn/i)).toBeInTheDocument();
    });

    // Remove a placed chunk by clicking it in the answer zone -> counter drops to 5/6
    const firstPlacedButtons = screen.getAllByRole('button', { name: drill1.shuffledChunks[0] });
    fireEvent.click(firstPlacedButtons[0]);
    expect(screen.getByText(/Đã ghép 5\/6 cụm/i)).toBeInTheDocument();

    // Re-add that chunk and check wrong again so "Xem đáp án chuẩn" appears, then reveal
    const bankButtons = screen.getAllByRole('button', { name: drill1.shuffledChunks[0] });
    fireEvent.click(bankButtons[bankButtons.length - 1]);
    fireEvent.click(screen.getAllByRole('button', { name: /Kiểm tra câu/i })[0]);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Xem đáp án chuẩn/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Xem đáp án chuẩn/i }));
    await waitFor(() => {
      expect(screen.getByText(/Thực hành Ghép Câu Chuẩn Bản Xứ \(1\/2\)/i)).toBeInTheDocument();
    });

    // Reset solved drill -> drops back to 0/2
    fireEvent.click(screen.getByRole('button', { name: /Xếp lại/i }));
    expect(screen.getByText(/Thực hành Ghép Câu Chuẩn Bản Xứ \(0\/2\)/i)).toBeInTheDocument();

    // Step 4 on Unit 04 (Cluster 1 milestone): renders Checkpoint #1 CTA + Sang Unit 05 button
    fireEvent.click(screen.getByRole('tab', { name: /Thực hành/i }));
    expect(screen.getByText(/Chinh phục Bài Thi Tổng Hợp #1/i)).toBeInTheDocument();
    const nextClusterBtn = screen.getByRole('button', { name: /Sang Unit 05/i });
    fireEvent.click(nextClusterBtn);
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Vật lý Đời thường & Quy luật Tự nhiên/i })
      ).toBeInTheDocument();
    });
  });

  it('excludes checkpoint exam IDs from EnglishStudyDesk completed unit count (never exceeds 12/12)', () => {
    const state = useAppStore.getState();
    useAppStore.setState({
      ...state,
      data: {
        ...state.data,
        completedLessonsByLang: {
          ...state.data.completedLessonsByLang,
          en: ['en-b1-u1', 'en-checkpoint-1', 'en-checkpoint-2', 'en-checkpoint-3'],
        },
        quizScoresByLang: {
          ...state.data.quizScoresByLang,
          en: { 'en-b1-u1': 90, 'en-checkpoint-1': 85, 'en-checkpoint-2': 88, 'en-checkpoint-3': 92 },
        },
      },
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText('1/12 bài (8%)')).toBeInTheDocument();
    expect(screen.getByText('1/12 bài hoàn thành')).toBeInTheDocument();
    expect(screen.getByText('Thi #1: 85%')).toBeInTheDocument();
    expect(screen.getByText('Thi #2: 88%')).toBeInTheDocument();
    expect(screen.getByText('Thi #3: 92%')).toBeInTheDocument();
  });
});
