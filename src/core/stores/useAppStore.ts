import { create } from 'zustand';
import type {
  AiAccountSettings,
  AudioRate,
  CustomVocabDeck,
  DailyMissionProgress,
  EnglishAccent,
  HanziFontMode,
  LanguageCode,
  LanguagePrefs,
  PersistedAppData,
  ReadingFontScale,
  SrsCard,
  SrsRating,
} from '@core/domain/types';
import {
  DEFAULT_GEMINI_MODEL,
  getStoredGeminiKey,
  getStoredGeminiModel,
  setStoredGeminiKey,
  setStoredGeminiModel,
  syncGeminiRuntimeFromAccount,
} from '@core/ai/geminiService';
import {
  appRepository,
  createDefaultAppData,
  ensureLangPrefs,
} from '@core/repositories/localStorageRepo';
import {
  deleteAccountAiKeyFromDb,
  detectAuthBackendMode,
  getActiveSession,
  loadProgressForSession,
  loginAccountService,
  logoutAccountService,
  registerAccountService,
  saveAccountAiSettingsToDb,
  saveProgressForSession,
  updateLocalDisplayName,
  type AuthBackendMode,
  type AuthUser,
} from '@core/auth/authService';
import { createInitialSrsCard, getStudyDateString, isCardDue, reviewSrsCard } from '@core/srs/engine';

export const DEFAULT_CUSTOM_DECKS_EN: CustomVocabDeck[] = [
  { id: 'deck_work', name: 'Công việc & Họp hành', vocabIds: [], createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'deck_daily', name: 'Giao tiếp Đời sống', vocabIds: [], createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'deck_travel', name: 'Du lịch & Sân bay', vocabIds: [], createdAt: '2026-01-01T00:00:00.000Z' },
];

export interface ToastNotice {
  id: number;
  message: string;
  tone?: 'neutral' | 'success' | 'warning';
}

export interface InspectedContext {
  sentenceEn: string;
  sentenceVi: string;
}

interface AppStoreState {
  initialized: boolean;
  data: PersistedAppData;
  inspectedVocabId: string | null;
  inspectedContext: InspectedContext | null;
  zenMode: boolean;
  shortcutsOpen: boolean;
  quickLookupOpen: boolean;
  aiSettingsOpen: boolean;
  authModalOpen: boolean;
  currentUser: AuthUser | null;
  authBackendMode: AuthBackendMode;
  storageWarning: string | null;
  speechFallbackNotice: string | null;
  toast: ToastNotice | null;

  hydrate: () => Promise<void>;
  setActiveLang: (lang: LanguageCode) => void;
  updateLangPrefs: (patch: Partial<LanguagePrefs>) => void;
  togglePinyin: () => void;
  toggleToneColors: () => void;
  toggleTranslation: () => void;
  cycleReadingFontScale: () => void;
  setHanziFontMode: (mode: HanziFontMode) => void;
  setAudioRate: (rate: AudioRate) => void;
  setEnglishAccent: (accent: EnglishAccent) => void;
  setZenMode: (value: boolean) => void;
  toggleZenMode: () => void;
  setShortcutsOpen: (open: boolean) => void;
  setQuickLookupOpen: (open: boolean) => void;
  setAiSettingsOpen: (open: boolean) => void;
  setAuthModalOpen: (open: boolean) => void;
  registerAccount: (args: {
    username: string;
    displayName: string;
    password: string;
    carryGuestProgress?: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginAccount: (args: {
    username: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logoutAccount: () => Promise<void>;
  updateAccountDisplayName: (displayName: string) => void;
  syncAccountProgress: () => Promise<boolean>;
  updateAiSettings: (patch: Partial<AiAccountSettings>) => Promise<{ savedToDatabase: boolean }>;
  clearAccountAiKey: () => Promise<{ deletedFromDatabase: boolean }>;

  inspectVocab: (vocabId: string | null, context?: InspectedContext | null) => void;
  saveVocabToSrs: (vocabId: string, lang?: LanguageCode) => boolean;
  saveMultipleVocabToSrs: (vocabIds: string[], lang?: LanguageCode) => number;
  isVocabInSrs: (vocabId: string, lang?: LanguageCode) => boolean;
  gradeSrsCard: (cardId: string, rating: SrsRating) => { requeued: boolean; nextLabelVi: string } | null;
  getDueCards: (lang?: LanguageCode) => SrsCard[];

  markLessonCompleted: (lessonId: string, scorePercent: number) => void;
  recordReadingCompleted: (readingId: string, wpm: number) => void;
  toggleInterestedTrack: (lang: LanguageCode) => void;
  createCustomDeckEn: (name: string) => string | null;
  deleteCustomDeckEn: (deckId: string) => void;
  toggleVocabInCustomDeckEn: (deckId: string, vocabId: string) => boolean;
  markDailyMissionStep: (step: keyof DailyMissionProgress) => void;

  exportBackupJson: () => string;
  importBackupJson: (raw: string) => { ok: boolean; error?: string };

  setSpeechFallbackNotice: (msg: string | null) => void;
  showToast: (message: string, tone?: ToastNotice['tone']) => void;
  clearToast: () => void;
}

let toastTimer: number | null = null;
let mutationSeq = 0;

function persistData(
  data: PersistedAppData,
  set: (partial: Partial<AppStoreState>) => void
): void {
  mutationSeq += 1;
  void saveProgressForSession(getActiveSession(), data).then((res) => {
    if (!res.ok && res.warning) {
      set({ storageWarning: res.warning });
    }
  });
}

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function bumpActivityToday(data: PersistedAppData, amount = 1): Record<string, number> {
  const key = todayIsoDate();
  const prev = data.activityByDate ?? {};
  return {
    ...prev,
    [key]: (prev[key] ?? 0) + amount,
  };
}

export const useAppStore = create<AppStoreState>((set, get) => ({
  initialized: false,
  data: createDefaultAppData(),
  inspectedVocabId: null,
  inspectedContext: null,
  zenMode: false,
  shortcutsOpen: false,
  quickLookupOpen: false,
  aiSettingsOpen: false,
  authModalOpen: false,
  currentUser: getActiveSession()?.user ?? null,
  authBackendMode: 'local-browser',
  storageWarning: null,
  speechFallbackNotice: null,
  toast: null,

  hydrate: async () => {
    if (get().initialized) return;
    const seqAtStart = mutationSeq;
    const mode = await detectAuthBackendMode();
    const session = getActiveSession();
    const loaded = await loadProgressForSession(session);
    // Prevent stale async hydration from overwriting newer user interactions
    if (get().initialized || mutationSeq !== seqAtStart) return;
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-lang', loaded.activeLang);
    }
    syncGeminiRuntimeFromAccount(session?.user.id ?? null, loaded.aiSettings);
    set({
      data: loaded,
      initialized: true,
      currentUser: session?.user ?? null,
      authBackendMode: mode,
    });
  },

  setActiveLang: (lang) => {
    const { data } = get();
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-lang', lang);
    }
    const next: PersistedAppData = {
      ...data,
      activeLang: lang,
    };
    set({ data: next, inspectedVocabId: null });
    persistData(next, set);
  },

  updateLangPrefs: (patch) => {
    const { data } = get();
    const lang = data.activeLang;
    const current = ensureLangPrefs(data, lang);
    const next: PersistedAppData = {
      ...data,
      prefsByLang: {
        ...data.prefsByLang,
        [lang]: { ...current, ...patch },
      },
    };
    set({ data: next });
    persistData(next, set);
  },

  togglePinyin: () => {
    const { data, updateLangPrefs } = get();
    const current = ensureLangPrefs(data, data.activeLang);
    updateLangPrefs({ showPinyin: !current.showPinyin });
  },

  toggleToneColors: () => {
    const { data, updateLangPrefs } = get();
    const current = ensureLangPrefs(data, data.activeLang);
    updateLangPrefs({ showToneColors: !current.showToneColors });
  },

  toggleTranslation: () => {
    const { data, updateLangPrefs } = get();
    const current = ensureLangPrefs(data, data.activeLang);
    updateLangPrefs({ showTranslation: !current.showTranslation });
  },

  cycleReadingFontScale: () => {
    const { data, updateLangPrefs } = get();
    const current = ensureLangPrefs(data, data.activeLang);
    const order: ReadingFontScale[] = ['sm', 'md', 'lg'];
    const nextScale = order[(order.indexOf(current.readingFontScale) + 1) % order.length];
    updateLangPrefs({ readingFontScale: nextScale });
  },

  setHanziFontMode: (mode) => get().updateLangPrefs({ hanziFontMode: mode }),

  setAudioRate: (rate) => get().updateLangPrefs({ audioRate: rate }),

  setEnglishAccent: (accent) => get().updateLangPrefs({ englishAccent: accent }),

  setZenMode: (value) => set({ zenMode: value }),

  toggleZenMode: () => set((s) => ({ zenMode: !s.zenMode })),

  setShortcutsOpen: (open) => set({ shortcutsOpen: open }),
  setQuickLookupOpen: (open) => set({ quickLookupOpen: open }),
  setAiSettingsOpen: (open) => set({ aiSettingsOpen: open }),
  setAuthModalOpen: (open) => set({ authModalOpen: open }),

  registerAccount: async ({ username, displayName, password, carryGuestProgress = true }) => {
    const guestKey = getStoredGeminiKey();
    const guestModel = getStoredGeminiModel();
    const res = await registerAccountService({ username, displayName, password });
    if (!res.ok) return { ok: false, error: res.error };

    const carriedAiSettings: AiAccountSettings | undefined =
      carryGuestProgress && (guestKey || guestModel !== DEFAULT_GEMINI_MODEL)
        ? {
            geminiApiKey: guestKey || undefined,
            geminiModel: guestModel,
          }
        : undefined;

    const nextData: PersistedAppData = carryGuestProgress
      ? {
          ...get().data,
          ...(carriedAiSettings ? { aiSettings: carriedAiSettings } : {}),
          updatedAt: new Date().toISOString(),
        }
      : createDefaultAppData();

    syncGeminiRuntimeFromAccount(res.session.user.id, nextData.aiSettings);
    await saveProgressForSession(res.session, nextData);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-lang', nextData.activeLang);
    }
    set({
      currentUser: res.session.user,
      authBackendMode: res.session.mode,
      data: nextData,
      inspectedVocabId: null,
    });
    get().showToast(`Chào mừng ${res.session.user.displayName}! Tiến trình riêng của bạn đã sẵn sàng.`, 'success');
    return { ok: true };
  },

  loginAccount: async ({ username, password }) => {
    const res = await loginAccountService({ username, password });
    if (!res.ok) return { ok: false, error: res.error };

    const loaded = await loadProgressForSession(res.session);
    syncGeminiRuntimeFromAccount(res.session.user.id, loaded.aiSettings);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-lang', loaded.activeLang);
    }
    set({
      currentUser: res.session.user,
      authBackendMode: res.session.mode,
      data: loaded,
      inspectedVocabId: null,
    });
    get().showToast(`Đã đăng nhập tài khoản ${res.session.user.displayName}.`, 'success');
    return { ok: true };
  },

  logoutAccount: async () => {
    await logoutAccountService();
    const guestData = await loadProgressForSession(null);
    syncGeminiRuntimeFromAccount(null, guestData.aiSettings);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-lang', guestData.activeLang);
    }
    set({
      currentUser: null,
      data: guestData,
      inspectedVocabId: null,
    });
    get().showToast('Đã đăng xuất. Đang ở chế độ Khách cục bộ.');
  },

  updateAccountDisplayName: (displayName) => {
    const updated = updateLocalDisplayName(displayName);
    if (updated) {
      set({ currentUser: updated });
      get().showToast('Đã cập nhật tên hiển thị.', 'success');
    }
  },

  updateAiSettings: async (patch) => {
    const { data } = get();
    const nextAiSettings: AiAccountSettings = {
      geminiApiKey:
        patch.geminiApiKey !== undefined
          ? patch.geminiApiKey.trim() || undefined
          : data.aiSettings?.geminiApiKey,
      geminiModel:
        patch.geminiModel !== undefined
          ? patch.geminiModel.trim() || DEFAULT_GEMINI_MODEL
          : data.aiSettings?.geminiModel ?? getStoredGeminiModel(),
    };
    if (patch.geminiApiKey !== undefined) {
      setStoredGeminiKey(patch.geminiApiKey);
    }
    if (patch.geminiModel !== undefined) {
      setStoredGeminiModel(patch.geminiModel);
    }
    const next: PersistedAppData = {
      ...data,
      aiSettings: nextAiSettings,
      updatedAt: new Date().toISOString(),
    };
    set({ data: next });
    persistData(next, set);
    const dbRes = await saveAccountAiSettingsToDb(getActiveSession(), nextAiSettings);
    return { savedToDatabase: dbRes.savedToDatabase };
  },

  clearAccountAiKey: async () => {
    const { data } = get();
    setStoredGeminiKey('');
    const nextAiSettings: AiAccountSettings = {
      geminiApiKey: undefined,
      geminiModel: data.aiSettings?.geminiModel ?? getStoredGeminiModel(),
    };
    const next: PersistedAppData = {
      ...data,
      aiSettings: nextAiSettings,
      updatedAt: new Date().toISOString(),
    };
    set({ data: next });
    persistData(next, set);
    const dbRes = await deleteAccountAiKeyFromDb(getActiveSession());
    return { deletedFromDatabase: dbRes.deletedFromDatabase };
  },

  syncAccountProgress: async () => {
    const session = getActiveSession();
    if (!session) return false;
    const res = await saveProgressForSession(session, get().data);
    if (res.ok) {
      get().showToast('Đã lưu và đồng bộ tiến trình tài khoản.', 'success');
    }
    return res.ok;
  },

  inspectVocab: (vocabId, context = null) =>
    set({ inspectedVocabId: vocabId, inspectedContext: vocabId ? context : null }),

  isVocabInSrs: (vocabId, lang) => {
    const { data } = get();
    const targetLang = lang ?? data.activeLang;
    const cards = data.srsByLang[targetLang] ?? [];
    return cards.some((card) => card.vocabId === vocabId);
  },

  saveVocabToSrs: (vocabId, lang) => {
    const { data, showToast } = get();
    const targetLang = lang ?? data.activeLang;
    const existing = data.srsByLang[targetLang] ?? [];
    if (existing.some((c) => c.vocabId === vocabId)) {
      showToast('Từ này đã có trong kho ôn tập SRS.', 'neutral');
      return false;
    }

    const newCard = createInitialSrsCard(targetLang, vocabId);
    const next: PersistedAppData = {
      ...data,
      srsByLang: {
        ...data.srsByLang,
        [targetLang]: [newCard, ...existing],
      },
      activityByDate: bumpActivityToday(data, 1),
    };
    set({ data: next });
    persistData(next, set);
    showToast('Đã lưu vào hàng đợi ôn tập SRS.', 'success');
    return true;
  },

  saveMultipleVocabToSrs: (vocabIds, lang) => {
    const { data, showToast } = get();
    const targetLang = lang ?? data.activeLang;
    const existing = data.srsByLang[targetLang] ?? [];
    const existingSet = new Set(existing.map((c) => c.vocabId));
    const uniqueToAdd = Array.from(new Set(vocabIds)).filter((id) => !existingSet.has(id));

    if (uniqueToAdd.length === 0) {
      showToast('Toàn bộ từ vựng bài này đã có trong kho SRS.', 'neutral');
      return 0;
    }

    const newCards = uniqueToAdd.map((id) => createInitialSrsCard(targetLang, id));
    const next: PersistedAppData = {
      ...data,
      srsByLang: {
        ...data.srsByLang,
        [targetLang]: [...newCards, ...existing],
      },
    };
    set({ data: next });
    persistData(next, set);
    showToast(`Đã lưu thêm ${uniqueToAdd.length} từ mới vào hàng đợi SRS.`, 'success');
    return uniqueToAdd.length;
  },

  gradeSrsCard: (cardId, rating) => {
    const { data } = get();
    const lang = data.activeLang;
    const cards = data.srsByLang[lang] ?? [];
    const idx = cards.findIndex((c) => c.id === cardId);
    if (idx === -1) return null;

    const outcome = reviewSrsCard(cards[idx], rating);
    const updatedCards = [...cards];
    updatedCards[idx] = outcome.card;

    const todayKey = getStudyDateString();
    const prevMission = data.dailyMissionByDate?.[todayKey] ?? {};
    const next: PersistedAppData = {
      ...data,
      srsByLang: {
        ...data.srsByLang,
        [lang]: updatedCards,
      },
      activityByDate: bumpActivityToday(data, 1),
      ...(lang === 'en'
        ? {
            dailyMissionByDate: {
              ...(data.dailyMissionByDate ?? {}),
              [todayKey]: { ...prevMission, srsDone: true },
            },
          }
        : {}),
    };
    set({ data: next });
    persistData(next, set);
    return {
      requeued: outcome.shouldRequeueInSession,
      nextLabelVi: outcome.nextLabelVi,
    };
  },

  getDueCards: (lang) => {
    const { data } = get();
    const targetLang = lang ?? data.activeLang;
    const cards = data.srsByLang[targetLang] ?? [];
    return cards.filter((c) => isCardDue(c));
  },

  markLessonCompleted: (lessonId, scorePercent) => {
    const { data, showToast } = get();
    const lang = data.activeLang;
    const completed = data.completedLessonsByLang[lang] ?? [];
    const scores = data.quizScoresByLang[lang] ?? {};
    const nextCompleted =
      scorePercent >= 80 && !completed.includes(lessonId)
        ? [...completed, lessonId]
        : completed;

    const next: PersistedAppData = {
      ...data,
      completedLessonsByLang: {
        ...data.completedLessonsByLang,
        [lang]: nextCompleted,
      },
      quizScoresByLang: {
        ...data.quizScoresByLang,
        [lang]: {
          ...scores,
          [lessonId]: Math.max(scores[lessonId] ?? 0, scorePercent),
        },
      },
      activityByDate: bumpActivityToday(data, 2),
    };
    set({ data: next });
    persistData(next, set);
    if (scorePercent >= 80) {
      showToast(`Hoàn thành bài học (${scorePercent}%). Tiến độ đã được lưu.`, 'success');
    }
  },

  recordReadingCompleted: (readingId, wpm) => {
    const { data, showToast } = get();
    const lang = data.activeLang;
    const prevByLang = data.readReadingsByLang ?? { zh: {}, en: {}, ko: {}, ja: {} };
    const langReads = prevByLang[lang] ?? {};
    const safeWpm = Math.max(40, Math.min(450, Math.round(wpm)));
    const next: PersistedAppData = {
      ...data,
      readReadingsByLang: {
        ...prevByLang,
        [lang]: {
          ...langReads,
          [readingId]: Math.max(langReads[readingId] ?? 0, safeWpm),
        },
      },
      activityByDate: bumpActivityToday(data, 2),
    };
    set({ data: next });
    persistData(next, set);
    showToast(`Đã hoàn thành bài đọc (~${safeWpm} từ/phút).`, 'success');
  },

  toggleInterestedTrack: (lang) => {
    const { data, showToast } = get();
    const exists = data.interestedTracks.includes(lang);
    const nextTracks = exists
      ? data.interestedTracks.filter((item) => item !== lang)
      : [...data.interestedTracks, lang];
    const next: PersistedAppData = {
      ...data,
      interestedTracks: nextTracks,
    };
    set({ data: next });
    persistData(next, set);
    showToast(
      exists ? 'Đã bỏ đánh dấu quan tâm lộ trình.' : 'Đã ghi nhận quan tâm cho lộ trình Giai đoạn 2.',
      'neutral'
    );
  },

  createCustomDeckEn: (name) => {
    const clean = name.trim().slice(0, 40);
    if (!clean) return null;
    const { data, showToast } = get();
    const baseDecks = data.customDecksEn ?? DEFAULT_CUSTOM_DECKS_EN;
    if (baseDecks.some((d) => d.name.toLowerCase() === clean.toLowerCase())) {
      showToast('Tên bộ từ này đã tồn tại.', 'warning');
      return null;
    }
    const newDeck: CustomVocabDeck = {
      id: `deck_${Date.now().toString(36)}`,
      name: clean,
      vocabIds: [],
      createdAt: new Date().toISOString(),
    };
    const next: PersistedAppData = {
      ...data,
      customDecksEn: [...baseDecks, newDeck],
    };
    set({ data: next });
    persistData(next, set);
    showToast(`Đã tạo bộ từ cá nhân "${clean}".`, 'success');
    return newDeck.id;
  },

  deleteCustomDeckEn: (deckId) => {
    const { data, showToast } = get();
    const baseDecks = data.customDecksEn ?? DEFAULT_CUSTOM_DECKS_EN;
    const target = baseDecks.find((d) => d.id === deckId);
    if (!target) return;
    const next: PersistedAppData = {
      ...data,
      customDecksEn: baseDecks.filter((d) => d.id !== deckId),
    };
    set({ data: next });
    persistData(next, set);
    showToast(`Đã xóa bộ từ "${target.name}".`, 'neutral');
  },

  toggleVocabInCustomDeckEn: (deckId, vocabId) => {
    const { data, showToast } = get();
    const baseDecks = data.customDecksEn ?? DEFAULT_CUSTOM_DECKS_EN;
    const deck = baseDecks.find((d) => d.id === deckId);
    if (!deck) return false;

    const alreadyIn = deck.vocabIds.includes(vocabId);
    const updatedDecks = baseDecks.map((d) => {
      if (d.id !== deckId) return d;
      return {
        ...d,
        vocabIds: alreadyIn
          ? d.vocabIds.filter((id) => id !== vocabId)
          : [vocabId, ...d.vocabIds],
      };
    });

    const existingSrs = data.srsByLang.en ?? [];
    const shouldAddSrs = !alreadyIn && !existingSrs.some((c) => c.vocabId === vocabId);
    const nextSrs = shouldAddSrs
      ? [createInitialSrsCard('en', vocabId), ...existingSrs]
      : existingSrs;

    const next: PersistedAppData = {
      ...data,
      customDecksEn: updatedDecks,
      srsByLang: {
        ...data.srsByLang,
        en: nextSrs,
      },
      ...(shouldAddSrs ? { activityByDate: bumpActivityToday(data, 1) } : {}),
    };
    set({ data: next });
    persistData(next, set);
    showToast(
      alreadyIn
        ? `Đã bỏ khỏi bộ "${deck.name}".`
        : `Đã thêm vào bộ "${deck.name}"${shouldAddSrs ? ' & lưu SRS' : ''}.`,
      alreadyIn ? 'neutral' : 'success'
    );
    return !alreadyIn;
  },

  markDailyMissionStep: (step) => {
    const { data } = get();
    const todayKey = getStudyDateString();
    const prev = data.dailyMissionByDate?.[todayKey] ?? {};
    const already = Boolean(prev[step]);
    const next: PersistedAppData = {
      ...data,
      dailyMissionByDate: {
        ...(data.dailyMissionByDate ?? {}),
        [todayKey]: { ...prev, [step]: true },
      },
      ...(already ? {} : { activityByDate: bumpActivityToday(data, 1) }),
    };
    set({ data: next });
    persistData(next, set);
  },

  exportBackupJson: () => appRepository.exportJson(get().data),

  importBackupJson: (raw) => {
    const parsed = appRepository.parseImportJson(raw);
    if (!parsed.ok) return { ok: false, error: parsed.error };
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-lang', parsed.data.activeLang);
    }
    set({ data: parsed.data, inspectedVocabId: null });
    persistData(parsed.data, set);
    get().showToast('Đã khôi phục dữ liệu học tập từ bản sao lưu.', 'success');
    return { ok: true };
  },

  setSpeechFallbackNotice: (msg) => set({ speechFallbackNotice: msg }),

  showToast: (message, tone = 'neutral') => {
    if (toastTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(toastTimer);
    }
    const id = Date.now();
    set({ toast: { id, message, tone } });
    if (typeof window !== 'undefined') {
      toastTimer = window.setTimeout(() => {
        if (get().toast?.id === id) {
          set({ toast: null });
        }
      }, 2800);
    }
  },

  clearToast: () => set({ toast: null }),
}));
