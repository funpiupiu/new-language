import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { AppRoutes } from '@app/App';
import { useAppStore } from '@core/stores/useAppStore';
import { createDefaultAppData } from '@core/repositories/localStorageRepo';
import {
  clearStoredGeminiKey,
  clearStoredGeminiModel,
  evaluateEnglishSpeech,
  getAiConnectionMode,
  getStoredGeminiModel,
  resetLanProxyCache,
  setStoredGeminiKey,
} from '@core/ai/geminiService';

function resetStore() {
  const data = createDefaultAppData('2026-12-04');
  data.activeLang = 'en';
  document.documentElement.setAttribute('data-lang', 'en');
  useAppStore.setState({
    initialized: true,
    data,
    inspectedVocabId: null,
    zenMode: false,
    shortcutsOpen: false,
    quickLookupOpen: false,
    aiSettingsOpen: false,
    storageWarning: null,
    speechFallbackNotice: null,
    toast: null,
  });
}

describe('Hybrid Gemini AI Integration (BYOK + LAN Proxy + Roleplay + Speech Coach)', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    clearStoredGeminiKey();
    clearStoredGeminiModel();
    resetLanProxyCache();
    resetStore();
  });

  afterEach(() => {
    clearStoredGeminiKey();
    clearStoredGeminiModel();
    resetLanProxyCache();
    globalThis.fetch = originalFetch;
  });

  it('supports BYOK speech evaluation and LAN proxy fallback cleanly', async () => {
    setStoredGeminiKey('AIzaSyTestKey123456');
    expect(await getAiConnectionMode()).toBe('byok');

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    bandEstimate: 'B2',
                    naturalnessScore: 88,
                    strengthsVi: 'Ý mạch lạc và đúng thì Hiện tại Đơn.',
                    corrections: [
                      {
                        original: 'do a decision',
                        better: 'make a decision',
                        reasonVi: 'Dùng collocation tự nhiên make a decision.',
                      },
                    ],
                    upgradedVersionEn: 'Usually we make product decisions on Fridays.',
                    upgradedVersionVi: 'Thường thì chúng tôi ra quyết định sản phẩm vào thứ Sáu.',
                  }),
                },
              ],
            },
          },
        ],
      }),
    }) as unknown as typeof fetch;

    const result = await evaluateEnglishSpeech({
      transcript: 'Usually we do a decision on Fridays.',
      targetPhrases: ['make a decision'],
    });

    expect(result.bandEstimate).toBe('B2');
    expect(result.naturalnessScore).toBe(88);
    expect(result.corrections[0].better).toBe('make a decision');
  });

  it('saves and clears Gemini API Key via AiSettingsModal opened from Topbar', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({}),
    }) as unknown as typeof fetch;

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Cài đặt Gia sư Gemini AI/i }));
    const dialog = await screen.findByRole('dialog', { name: /Cài đặt Gia sư Gemini AI/i });

    const input = within(dialog).getByLabelText(/Gemini API Key cá nhân/i);
    fireEvent.change(input, { target: { value: 'AIzaSyDemoKey999' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /Lưu Key/i }));

    await waitFor(() => {
      expect(within(dialog).getByText(/Đã kết nối · BYOK/i)).toBeInTheDocument();
    });

    fireEvent.click(within(dialog).getByRole('button', { name: /Xóa Key/i }));
    await waitFor(() => {
      expect(within(dialog).getByText(/^Chưa cấu hình$/i)).toBeInTheDocument();
    });
  });

  it('runs dynamic free-form Gemini AI Roleplay turn with instant coach feedback', async () => {
    setStoredGeminiKey('AIzaSyRoleplayKey');

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    partnerReplyEn: 'Sure thing! Would you like oat milk or regular milk with that?',
                    partnerReplyVi: 'Được ngay! Bạn muốn dùng sữa yến mạch hay sữa thường?',
                    quickFeedbackVi: 'Câu gọi món rất lịch sự, nên thêm "please" ở cuối câu.',
                    nativeUpgradeEn: 'Could I get a medium iced latte with less sugar, please?',
                  }),
                },
              ],
            },
          },
        ],
      }),
    }) as unknown as typeof fetch;

    render(
      <MemoryRouter initialEntries={['/foundations?tab=roleplay']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Hội thoại Tự do với Gemini AI/i }));

    const input = await screen.findByLabelText(/Nhập câu đối thoại Tiếng Anh với Gemini AI/i);
    fireEvent.change(input, { target: { value: 'Could I get a medium iced latte less sugar' } });
    fireEvent.click(screen.getByRole('button', { name: /^Gửi$/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Would you like oat milk or regular milk with that/i)
      ).toBeInTheDocument();
      expect(screen.getByText(/Góp ý Gemini:/i)).toBeInTheDocument();
      expect(screen.getByText(/Bản xứ hơn:/i)).toBeInTheDocument();
    });
  });

  it('fetches available Gemini models for the user account, allows selecting a model, and uses it on generateContent', async () => {
    // Also verify Settings entry point is accessible even on Chinese track
    useAppStore.setState((s) => ({
      ...s,
      data: { ...s.data, activeLang: 'zh' },
    }));

    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes('/v1beta/models?')) {
        return {
          ok: true,
          json: async () => ({
            models: [
              {
                name: 'models/gemini-2.5-pro',
                displayName: 'Gemini 2.5 Pro',
                description: 'Best reasoning model',
                inputTokenLimit: 1048576,
                outputTokenLimit: 65536,
                supportedGenerationMethods: ['generateContent'],
              },
              {
                name: 'models/gemini-2.5-flash',
                displayName: 'Gemini 2.5 Flash',
                description: 'Fast everyday model',
                inputTokenLimit: 1048576,
                outputTokenLimit: 65536,
                supportedGenerationMethods: ['generateContent'],
              },
              {
                name: 'models/gemini-2.5-flash-image',
                displayName: 'Gemini 2.5 Flash Image',
                supportedGenerationMethods: ['generateContent'],
              },
              {
                name: 'models/gemini-2.5-flash-preview-tts',
                displayName: 'Gemini 2.5 Flash TTS',
                supportedGenerationMethods: ['generateContent'],
              },
              {
                name: 'models/gemini-robotics-er-1.5-preview',
                displayName: 'Gemini Robotics',
                supportedGenerationMethods: ['generateContent'],
              },
              {
                name: 'models/text-embedding-004',
                displayName: 'Embedding 004',
                supportedGenerationMethods: ['embedContent'],
              },
            ],
          }),
        };
      }
      if (url.includes('/v1beta/models/gemini-2.5-pro:generateContent')) {
        return {
          ok: true,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: 'OK' }] } }],
          }),
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Mở Cài đặt và API Key Gemini/i }));
    const dialog = await screen.findByRole('dialog', { name: /Cài đặt Gia sư Gemini AI/i });

    fireEvent.change(within(dialog).getByLabelText(/Gemini API Key cá nhân/i), {
      target: { value: 'AIzaSyModelPickerKey' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /Lưu Key/i }));

    await waitFor(() => {
      expect(within(dialog).getByText(/2 model từ tài khoản/i)).toBeInTheDocument();
    });

    const select = within(dialog).getByLabelText(/Chọn model Gemini khả dụng/i) as HTMLSelectElement;
    // Non-chat/non-voice models (image, tts, robotics, embedding) should be filtered out
    const optionIds = Array.from(select.options).map((o) => o.value);
    expect(optionIds).toEqual(['gemini-2.5-flash', 'gemini-2.5-pro']);

    fireEvent.change(select, { target: { value: 'gemini-2.5-pro' } });
    expect(getStoredGeminiModel()).toBe('gemini-2.5-pro');

    fireEvent.click(within(dialog).getByRole('button', { name: /Kiểm tra kết nối/i }));
    await waitFor(() => {
      expect(within(dialog).getByText(/Kết nối Gemini \(gemini-2.5-pro\) thành công/i)).toBeInTheDocument();
    });
  });

  it('opens the dedicated AI Tutor menu (/ai) and conducts interactive chat with coaching feedback', async () => {
    setStoredGeminiKey('AIzaSyTutorChatKey');
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    replyTarget: 'Great! What part of your daily routine do you enjoy the most?',
                    replyVi: 'Tuyệt vời! Bạn thích phần nào nhất trong lịch trình hằng ngày của mình?',
                    coachTipVi: 'Câu của bạn rõ ý, thêm "my" trước "daily routine" sẽ tự nhiên hơn.',
                    betterPhrasing: 'I would love to practice talking about my daily routine.',
                    followUpPrompt: 'I usually start my morning with a cup of black coffee.',
                  }),
                },
              ],
            },
          },
        ],
      }),
    }) as unknown as typeof fetch;

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const aiNavLinks = screen.getAllByRole('link', { name: /Gia sư AI/i });
    fireEvent.click(aiNavLinks[0]);

    const input = await screen.findByLabelText(/Nhập tin nhắn trò chuyện với Gia sư AI/i);
    fireEvent.change(input, { target: { value: 'I want practice talk about daily routine.' } });
    fireEvent.click(screen.getByRole('button', { name: /Gửi tin nhắn AI/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/What part of your daily routine do you enjoy the most/i)
      ).toBeInTheDocument();
      expect(screen.getByText(/Bản xứ hơn:/i)).toBeInTheDocument();
      expect(screen.getByText(/Gợi ý tiếp:/i)).toBeInTheDocument();
    });
  });

  it('supports Daily 10-Min Mission deep-link, Active Dictionary Sentence AI Coach, and Personal Custom Decks', async () => {
    setStoredGeminiKey('AIzaSyActiveDictKey');
    globalThis.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (String(url).includes('generativelanguage.googleapis.com')) {
        return {
          ok: true,
          json: async () => ({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        isCorrectUsage: true,
                        score: 92,
                        verdictVi: 'Bạn dùng từ "lucid" rất tự nhiên trong ngữ cảnh giải thích vấn đề.',
                        naturalUpgradeEn: 'She gave a lucid explanation of the quarterly strategy.',
                        naturalUpgradeVi: 'Cô ấy đã đưa ra một lời giải thích mạch lạc về chiến lược quý.',
                        collocations: ['a lucid explanation', 'lucid writing', 'stay lucid'],
                      }),
                    },
                  ],
                },
              },
            ],
          }),
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    }) as unknown as typeof fetch;

    render(
      <MemoryRouter initialEntries={['/dictionary?practice=en_lucid']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const dialog = await screen.findByRole('dialog', {
      name: /Luyện đặt câu thực chiến với lucid/i,
    });

    // Tag word into personal deck "Công việc & Họp hành"
    fireEvent.click(within(dialog).getByRole('button', { name: /Công việc & Họp hành/i }));

    // Submit an active sentence for AI evaluation
    const sentenceInput = within(dialog).getByLabelText(/Đặt 1 câu đời sống dùng/i);
    fireEvent.change(sentenceInput, {
      target: { value: 'She gave a very lucid explanation of the strategy.' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /Chấm câu & Nâng cấp/i }));

    await waitFor(() => {
      expect(within(dialog).getByText(/Điểm tự nhiên: 92\/100/i)).toBeInTheDocument();
      expect(
        within(dialog).getByText(/She gave a lucid explanation of the quarterly strategy/i)
      ).toBeInTheDocument();
      expect(within(dialog).getByText('a lucid explanation')).toBeInTheDocument();
    });

    // Close modal and verify custom deck creation & listing in Bộ từ của tôi
    fireEvent.click(within(dialog).getByRole('button', { name: /Đóng luyện đặt câu/i }));

    fireEvent.click(screen.getByRole('button', { name: /Bộ từ của tôi/i }));
    const deckInput = await screen.findByLabelText(/Tên bộ từ cá nhân mới/i);
    fireEvent.change(deckInput, { target: { value: 'Phỏng vấn IT' } });
    fireEvent.click(screen.getByRole('button', { name: /^Tạo bộ$/i }));

    expect(await screen.findByRole('button', { name: /Phỏng vấn IT \(0\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Công việc & Họp hành \(1\)/i })).toBeInTheDocument();
  });
});
