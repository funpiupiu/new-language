import type { LanguageCode, SrsCard, SrsRating } from '@core/domain/types';

export const LEECH_THRESHOLD = 6;
export const MASTERED_INTERVAL_DAYS = 21;
export const STUDY_DAY_BOUNDARY_HOUR = 4;

/**
 * Computes the logical study date (YYYY-MM-DD) using a 04:00 local boundary
 * so late-night study sessions after midnight remain part of the same study day.
 */
export function getStudyDateString(now: Date = new Date()): string {
  const shifted = new Date(now.getTime());
  if (shifted.getHours() < STUDY_DAY_BOUNDARY_HOUR) {
    shifted.setDate(shifted.getDate() - 1);
  }
  const year = shifted.getFullYear();
  const month = String(shifted.getMonth() + 1).padStart(2, '0');
  const day = String(shifted.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToStudyDate(baseDate: string, days: number): string {
  const [y, m, d] = baseDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialSrsCard(
  languageCode: LanguageCode,
  vocabId: string,
  today: string = getStudyDateString()
): SrsCard {
  return {
    id: `${languageCode}:${vocabId}`,
    languageCode,
    vocabId,
    state: 'new',
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    lapses: 0,
    isLeech: false,
    dueDate: today,
    lastReviewedAt: null,
  };
}

export function isCardDue(card: SrsCard, today: string = getStudyDateString()): boolean {
  return card.dueDate <= today;
}

export interface ReviewOutcome {
  card: SrsCard;
  shouldRequeueInSession: boolean;
  nextLabelVi: string;
}

/**
 * Pure SM-2+ spaced repetition transition.
 * Rating: 1 = Quên (Again), 2 = Khó (Hard), 3 = Tốt (Good), 4 = Dễ (Easy).
 */
export function reviewSrsCard(
  card: SrsCard,
  rating: SrsRating,
  now: Date = new Date()
): ReviewOutcome {
  const today = getStudyDateString(now);
  const reviewedIso = now.toISOString();

  if (rating === 1) {
    const nextLapses = card.state === 'new' ? card.lapses : card.lapses + 1;
    const nextState = card.state === 'new' ? 'learning' : 'relearning';
    return {
      card: {
        ...card,
        state: nextState,
        repetitions: 0,
        intervalDays: 0,
        easeFactor: Math.max(1.3, Number((card.easeFactor - 0.2).toFixed(2))),
        lapses: nextLapses,
        isLeech: nextLapses >= LEECH_THRESHOLD,
        dueDate: today,
        lastReviewedAt: reviewedIso,
      },
      shouldRequeueInSession: true,
      nextLabelVi: '10 phút',
    };
  }

  let nextInterval = 1;
  let nextEase = card.easeFactor;
  const nextReps = card.repetitions + 1;

  if (rating === 2) {
    nextEase = Math.max(1.3, Number((card.easeFactor - 0.15).toFixed(2)));
    nextInterval = card.intervalDays === 0 ? 1 : Math.max(1, Math.round(card.intervalDays * 1.2));
  } else if (rating === 3) {
    if (nextReps === 1) {
      nextInterval = 1;
    } else if (nextReps === 2) {
      nextInterval = 3;
    } else {
      nextInterval = Math.max(card.intervalDays + 1, Math.round(card.intervalDays * card.easeFactor));
    }
  } else {
    nextEase = Math.min(3.2, Number((card.easeFactor + 0.15).toFixed(2)));
    if (nextReps === 1) {
      nextInterval = 4;
    } else {
      nextInterval = Math.max(
        card.intervalDays + 2,
        Math.round(Math.max(1, card.intervalDays) * nextEase * 1.3)
      );
    }
  }

  const nextState = nextInterval >= MASTERED_INTERVAL_DAYS ? 'mastered' : 'review';

  return {
    card: {
      ...card,
      state: nextState,
      repetitions: nextReps,
      intervalDays: nextInterval,
      easeFactor: nextEase,
      dueDate: addDaysToStudyDate(today, nextInterval),
      lastReviewedAt: reviewedIso,
    },
    shouldRequeueInSession: false,
    nextLabelVi: `${nextInterval} ngày`,
  };
}

export function previewRatingIntervals(card: SrsCard, now: Date = new Date()): Record<SrsRating, string> {
  return {
    1: reviewSrsCard(card, 1, now).nextLabelVi,
    2: reviewSrsCard(card, 2, now).nextLabelVi,
    3: reviewSrsCard(card, 3, now).nextLabelVi,
    4: reviewSrsCard(card, 4, now).nextLabelVi,
  };
}
