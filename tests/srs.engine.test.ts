import { describe, expect, it } from 'vitest';
import {
  LEECH_THRESHOLD,
  MASTERED_INTERVAL_DAYS,
  createInitialSrsCard,
  getStudyDateString,
  isCardDue,
  previewRatingIntervals,
  reviewSrsCard,
} from '@core/srs/engine';

describe('Core SRS Engine (SM-2+)', () => {
  it('uses 04:00 local boundary for logical study date', () => {
    const lateNight = new Date(2026, 10, 30, 2, 30, 0); // 02:30 AM Nov 30
    const morning = new Date(2026, 10, 30, 4, 15, 0); // 04:15 AM Nov 30

    expect(getStudyDateString(lateNight)).toBe('2026-11-29');
    expect(getStudyDateString(morning)).toBe('2026-11-30');
  });

  it('requeues on Again (rating=1) and flags leech at threshold', () => {
    const now = new Date(2026, 10, 30, 10, 0, 0);
    let card = createInitialSrsCard('zh', 'zh_nihao', '2026-11-30');
    // Move to review first so subsequent failures count as lapses
    card = reviewSrsCard(card, 3, now).card;
    expect(card.state).toBe('review');
    expect(card.intervalDays).toBe(1);

    for (let i = 0; i < LEECH_THRESHOLD; i++) {
      const outcome = reviewSrsCard(card, 1, now);
      expect(outcome.shouldRequeueInSession).toBe(true);
      expect(outcome.card.repetitions).toBe(0);
      expect(outcome.card.intervalDays).toBe(0);
      expect(isCardDue(outcome.card, '2026-11-30')).toBe(true);
      card = outcome.card;
    }

    expect(card.lapses).toBe(LEECH_THRESHOLD);
    expect(card.isLeech).toBe(true);
    expect(card.state).toBe('relearning');
  });

  it('progresses intervals on Good/Easy and reaches mastered state', () => {
    const now = new Date(2026, 10, 30, 9, 0, 0);
    let card = createInitialSrsCard('zh', 'zh_cha', '2026-11-30');

    const preview = previewRatingIntervals(card, now);
    expect(preview[1]).toBe('10 phút');
    expect(preview[3]).toBe('1 ngày');
    expect(preview[4]).toBe('4 ngày');

    // Rep 1 (Good -> 1d)
    card = reviewSrsCard(card, 3, now).card;
    expect(card.intervalDays).toBe(1);

    // Rep 2 (Good -> 3d)
    card = reviewSrsCard(card, 3, now).card;
    expect(card.intervalDays).toBe(3);

    // Rep 3 (Easy -> >= 10d)
    card = reviewSrsCard(card, 4, now).card;
    expect(card.intervalDays).toBeGreaterThanOrEqual(9);

    // Rep 4 (Easy -> mastered >= 21d)
    card = reviewSrsCard(card, 4, now).card;
    expect(card.intervalDays).toBeGreaterThanOrEqual(MASTERED_INTERVAL_DAYS);
    expect(card.state).toBe('mastered');
  });
});
