import type {
  GradedText,
  LanguageTrackMeta,
  LessonUnit,
  RadicalEntry,
  VocabEntry,
} from '@core/domain/types';

export interface ILanguagePlugin {
  meta: LanguageTrackMeta;
  getVocabMap?: () => Record<string, VocabEntry>;
  getRadicals?: () => RadicalEntry[];
  getLessons?: () => LessonUnit[];
  getGradedTexts?: () => GradedText[];
}
