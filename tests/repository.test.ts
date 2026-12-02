import { describe, expect, it } from 'vitest';
import {
  LocalStorageAppRepository,
  STARTER_EN_SRS_VOCAB_IDS,
  createDefaultAppData,
} from '@core/repositories/localStorageRepo';

describe('LocalStorageAppRepository', () => {
  it('recovers gracefully to defaults if localStorage contains corrupted JSON', async () => {
    const repo = new LocalStorageAppRepository('nl:test:corrupt');
    window.localStorage.setItem('nl:test:corrupt', '{invalid-json');

    const loaded = await repo.load();
    expect(loaded.schemaVersion).toBe(3);
    expect(loaded.activeLang).toBe('zh');
    expect(loaded.srsByLang.zh.length).toBeGreaterThan(0);
    expect(loaded.srsByLang.en.length).toBe(STARTER_EN_SRS_VOCAB_IDS.length);
    expect(loaded.prefsByLang.en.englishAccent).toBe('en-US');
  });

  it('migrates schemaVersion 1 -> 3 non-destructively, preserving Chinese data and seeding English SRS + accent', async () => {
    const repo = new LocalStorageAppRepository('nl:test:migrate-v1');
    const base = createDefaultAppData('2026-11-30');
    const v1Snapshot = {
      ...base,
      schemaVersion: 1,
      completedLessonsByLang: {
        ...base.completedLessonsByLang,
        zh: ['zh-hsk1-u1'],
      },
      srsByLang: {
        ...base.srsByLang,
        en: [],
      },
    };
    window.localStorage.setItem('nl:test:migrate-v1', JSON.stringify(v1Snapshot));

    const migrated = await repo.load();
    expect(migrated.schemaVersion).toBe(3);
    expect(migrated.completedLessonsByLang.zh).toEqual(['zh-hsk1-u1']);
    expect(migrated.srsByLang.zh.length).toBe(base.srsByLang.zh.length);
    expect(migrated.srsByLang.en.length).toBe(STARTER_EN_SRS_VOCAB_IDS.length);
    expect(migrated.prefsByLang.en.showToneColors).toBe(true);
    expect(migrated.prefsByLang.en.englishAccent).toBe('en-US');
  });

  it('migrates schemaVersion 2 -> 3 non-destructively, preserving custom English prefs and cards', async () => {
    const repo = new LocalStorageAppRepository('nl:test:migrate-v2');
    const base = createDefaultAppData('2026-11-30');
    const v2Snapshot = {
      ...base,
      schemaVersion: 2,
      prefsByLang: {
        ...base.prefsByLang,
        en: {
          showPinyin: true,
          showToneColors: false,
          showTranslation: true,
          readingFontScale: 'lg' as const,
          hanziFontMode: 'sans' as const,
          audioRate: 0.75 as const,
        },
      },
      completedLessonsByLang: {
        ...base.completedLessonsByLang,
        en: ['en-b1-u1'],
      },
    };
    window.localStorage.setItem('nl:test:migrate-v2', JSON.stringify(v2Snapshot));

    const migrated = await repo.load();
    expect(migrated.schemaVersion).toBe(3);
    expect(migrated.completedLessonsByLang.en).toEqual(['en-b1-u1']);
    expect(migrated.prefsByLang.en.showToneColors).toBe(false);
    expect(migrated.prefsByLang.en.audioRate).toBe(0.75);
    expect(migrated.prefsByLang.en.englishAccent).toBe('en-US');
  });

  it('persists, exports, and validates imported JSON backup cleanly', async () => {
    const repo = new LocalStorageAppRepository('nl:test:roundtrip');
    const initial = createDefaultAppData('2026-11-30');
    initial.prefsByLang.zh.showPinyin = false;
    initial.prefsByLang.zh.showToneColors = true;
    initial.prefsByLang.en.englishAccent = 'en-GB';
    initial.completedLessonsByLang.zh.push('zh-hsk1-u1');
    initial.completedLessonsByLang.en.push('en-b2-u3');

    const saved = await repo.save(initial);
    expect(saved.ok).toBe(true);

    const loaded = await repo.load();
    expect(loaded.prefsByLang.zh.showPinyin).toBe(false);
    expect(loaded.prefsByLang.zh.showToneColors).toBe(true);
    expect(loaded.prefsByLang.en.englishAccent).toBe('en-GB');
    expect(loaded.completedLessonsByLang.zh).toContain('zh-hsk1-u1');
    expect(loaded.completedLessonsByLang.en).toContain('en-b2-u3');

    const exported = repo.exportJson(loaded);
    const validImport = repo.parseImportJson(exported);
    expect(validImport.ok).toBe(true);

    const badImport = repo.parseImportJson('{"schemaVersion": 999}');
    expect(badImport.ok).toBe(false);
  });
});
