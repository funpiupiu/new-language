import type { LanguageCode } from '@core/domain/types';
import type { ILanguagePlugin } from '@core/plugin/contracts';
import { chinesePlugin } from '@langs/chinese';
import { englishPlugin } from '@langs/english';
import { koreanPlugin } from '@langs/korean';
import { japanesePlugin } from '@langs/japanese';

export const LANGUAGE_REGISTRY: Record<LanguageCode, ILanguagePlugin> = {
  zh: chinesePlugin,
  en: englishPlugin,
  ko: koreanPlugin,
  ja: japanesePlugin,
};

export const LANGUAGE_LIST: ILanguagePlugin[] = [
  chinesePlugin,
  englishPlugin,
  koreanPlugin,
  japanesePlugin,
];

export function getLanguagePlugin(code: LanguageCode): ILanguagePlugin {
  return LANGUAGE_REGISTRY[code] ?? chinesePlugin;
}
