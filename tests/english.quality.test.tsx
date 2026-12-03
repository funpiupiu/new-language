import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AppRoutes } from '@app/App';
import { useAppStore } from '@core/stores/useAppStore';
import { createDefaultAppData } from '@core/repositories/localStorageRepo';
import { ENGLISH_LESSONS } from '@langs/english/data/lessons';
import { ENGLISH_LECTURE_NOTES } from '@langs/english/data/lessonLectures';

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
});
