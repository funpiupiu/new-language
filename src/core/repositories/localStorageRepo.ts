import {
  PersistedAppDataSchema,
  type LanguageCode,
  type LanguagePrefs,
  type PersistedAppData,
} from '@core/domain/types';
import { createInitialSrsCard, getStudyDateString } from '@core/srs/engine';

export const STORAGE_KEY = 'nl:v1:app-state';
export const CURRENT_SCHEMA_VERSION = 3 as const;

export interface IAppRepository {
  load(): Promise<PersistedAppData>;
  save(data: PersistedAppData): Promise<{ ok: boolean; warning?: string }>;
  exportJson(data: PersistedAppData): string;
  parseImportJson(raw: string): { ok: true; data: PersistedAppData } | { ok: false; error: string };
}

export const DEFAULT_LANG_PREFS: LanguagePrefs = {
  showPinyin: true,
  showToneColors: false,
  showTranslation: false,
  readingFontScale: 'md',
  hanziFontMode: 'serif',
  audioRate: 1.0,
  englishAccent: 'en-US',
};

export const STARTER_ZH_SRS_VOCAB_IDS = [
  'zh_nihao',
  'zh_nin',
  'zh_xiexie',
  'zh_mingzi',
  'zh_zhongguo',
  'zh_pengyou',
  'zh_xuexi',
  'zh_hanyu',
  'zh_cha',
  'zh_xiang',
];

export const STARTER_EN_SRS_VOCAB_IDS = [
  'en_lucid',
  'en_make_decision',
  'en_perspective',
  'en_consistent',
  'en_reach_consensus',
  'en_deliberate',
  'en_pay_attention',
  'en_credible',
  'en_take_initiative',
  'en_tradeoff',
];

export function createDefaultAppData(today: string = getStudyDateString()): PersistedAppData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    activeLang: 'zh',
    prefsByLang: {
      zh: { ...DEFAULT_LANG_PREFS },
      // For English: showPinyin maps to IPA toggle, showToneColors maps to Collocations highlight
      en: { ...DEFAULT_LANG_PREFS, showPinyin: false, showToneColors: true },
      ko: { ...DEFAULT_LANG_PREFS, showPinyin: false },
      ja: { ...DEFAULT_LANG_PREFS, showPinyin: true },
    },
    srsByLang: {
      zh: STARTER_ZH_SRS_VOCAB_IDS.map((vocabId) => createInitialSrsCard('zh', vocabId, today)),
      en: STARTER_EN_SRS_VOCAB_IDS.map((vocabId) => createInitialSrsCard('en', vocabId, today)),
      ko: [],
      ja: [],
    },
    completedLessonsByLang: {
      zh: [],
      en: [],
      ko: [],
      ja: [],
    },
    quizScoresByLang: {
      zh: {},
      en: {},
      ko: {},
      ja: {},
    },
    interestedTracks: [],
  };
}

/**
 * Non-destructive schema migration v1/v2 -> v3:
 * - Preserves 100% of existing Chinese and English state.
 * - Seeds English starter SRS cards if migrating from v1 with an empty English deck.
 * - Normalizes englishAccent ('en-US' | 'en-GB') across language preferences.
 */
export function migratePersistedData(
  data: PersistedAppData,
  today: string = getStudyDateString()
): PersistedAppData {
  if (data.schemaVersion === 3) return data;

  const isFromV1 = data.schemaVersion === 1;
  const seededEnCards =
    data.srsByLang.en.length > 0
      ? data.srsByLang.en
      : STARTER_EN_SRS_VOCAB_IDS.map((vocabId) => createInitialSrsCard('en', vocabId, today));

  return {
    ...data,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    prefsByLang: {
      zh: { ...data.prefsByLang.zh, englishAccent: data.prefsByLang.zh.englishAccent ?? 'en-US' },
      en: {
        ...data.prefsByLang.en,
        showToneColors: isFromV1 ? true : data.prefsByLang.en.showToneColors,
        englishAccent: data.prefsByLang.en.englishAccent ?? 'en-US',
      },
      ko: { ...data.prefsByLang.ko, englishAccent: data.prefsByLang.ko.englishAccent ?? 'en-US' },
      ja: { ...data.prefsByLang.ja, englishAccent: data.prefsByLang.ja.englishAccent ?? 'en-US' },
    },
    srsByLang: {
      ...data.srsByLang,
      en: seededEnCards,
    },
  };
}

export class LocalStorageAppRepository implements IAppRepository {
  private readonly storageKey: string;

  constructor(storageKey: string = STORAGE_KEY) {
    this.storageKey = storageKey;
  }

  public async load(): Promise<PersistedAppData> {
    if (typeof window === 'undefined') return createDefaultAppData();
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return createDefaultAppData();
      const parsedJson = JSON.parse(raw);
      const result = PersistedAppDataSchema.safeParse(parsedJson);
      if (result.success) {
        const migrated = migratePersistedData(result.data);
        if (result.data.schemaVersion !== migrated.schemaVersion) {
          void this.save(migrated);
        }
        return migrated;
      }
      return createDefaultAppData();
    } catch {
      return createDefaultAppData();
    }
  }

  public async save(data: PersistedAppData): Promise<{ ok: boolean; warning?: string }> {
    if (typeof window === 'undefined') return { ok: true };
    try {
      const envelope: PersistedAppData = {
        ...data,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(this.storageKey, JSON.stringify(envelope));
      return { ok: true };
    } catch {
      return {
        ok: false,
        warning: 'Trình duyệt đang giới hạn lưu trữ cục bộ; tiến độ hiện được giữ tạm trong phiên này.',
      };
    }
  }

  public exportJson(data: PersistedAppData): string {
    return JSON.stringify(
      {
        ...data,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
      },
      null,
      2
    );
  }

  public parseImportJson(raw: string): { ok: true; data: PersistedAppData } | { ok: false; error: string } {
    try {
      const parsed = JSON.parse(raw);
      const checked = PersistedAppDataSchema.safeParse(parsed);
      if (!checked.success) {
        return {
          ok: false,
          error: 'Tệp JSON không khớp định dạng sao lưu New Language (v1/v2).',
        };
      }
      return { ok: true, data: migratePersistedData(checked.data) };
    } catch {
      return {
        ok: false,
        error: 'Không thể đọc nội dung tệp JSON. Vui lòng kiểm tra lại tệp sao lưu.',
      };
    }
  }
}

export const appRepository: IAppRepository = new LocalStorageAppRepository();

export function ensureLangPrefs(data: PersistedAppData, lang: LanguageCode): LanguagePrefs {
  return data.prefsByLang[lang] ?? DEFAULT_LANG_PREFS;
}
