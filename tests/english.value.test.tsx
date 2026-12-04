import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { AppRoutes } from '@app/App';
import { useAppStore } from '@core/stores/useAppStore';
import { createDefaultAppData } from '@core/repositories/localStorageRepo';
import { VoiceRecorder } from '@ds/patterns/VoiceRecorder';
import { EVERYDAY_SCENARIOS } from '@langs/english/data/everydayScenarios';
import { ENGLISH_LESSONS } from '@langs/english/data/lessons';
import { getMediaForUnit, parsePublicMediaUrl } from '@langs/english/data/mediaResources';

function toLocalIso(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function resetEnglishStore(activityByDate: Record<string, number> = {}) {
  const data = createDefaultAppData(toLocalIso(0));
  data.activeLang = 'en';
  data.activityByDate = activityByDate;
  document.documentElement.setAttribute('data-lang', 'en');
  useAppStore.setState({
    initialized: true,
    data,
    inspectedVocabId: null,
    zenMode: false,
    shortcutsOpen: false,
    quickLookupOpen: false,
    storageWarning: null,
    speechFallbackNotice: null,
    toast: null,
  });
}

describe('High-Value English Daily Features (Speech Coach, Quick Lookup, Roleplay, Streak)', () => {
  const originalMediaDevices = navigator.mediaDevices;
  const originalMediaRecorder = globalThis.MediaRecorder;
  const originalWebkitSpeech = (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

  beforeEach(() => {
    resetEnglishStore();
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: originalMediaDevices,
      configurable: true,
    });
    Object.defineProperty(globalThis, 'MediaRecorder', {
      value: originalMediaRecorder,
      configurable: true,
    });
    (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition = originalWebkitSpeech;
  });

  it('transcribes live English speech in VoiceRecorder and auto-matches target phrases', async () => {
    let recognitionInstance: {
      lang: string;
      onresult: ((e: unknown) => void) | null;
      start: ReturnType<typeof vi.fn>;
      stop: ReturnType<typeof vi.fn>;
    } | null = null;

    class MockSpeechRecognition {
      lang = 'en-US';
      continuous = false;
      interimResults = false;
      onresult: ((e: unknown) => void) | null = null;
      onerror: (() => void) | null = null;
      onend: (() => void) | null = null;
      start = vi.fn();
      stop = vi.fn();
      constructor() {
        recognitionInstance = this;
      }
    }

    class MockMediaRecorder {
      state = 'recording';
      mimeType = 'audio/webm';
      ondataavailable: ((e: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      start = vi.fn();
      stop = vi.fn(() => {
        this.state = 'inactive';
        this.onstop?.();
      });
    }

    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: vi.fn().mockResolvedValue({
          getTracks: () => [{ stop: vi.fn() }],
        }),
      },
      configurable: true,
    });
    Object.defineProperty(globalThis, 'MediaRecorder', {
      value: MockMediaRecorder,
      configurable: true,
    });
    (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition = MockSpeechRecognition;

    const onMatched = vi.fn();
    render(
      <VoiceRecorder
        locale="en-GB"
        targetPhrases={['make a decision', 'reach a consensus']}
        onPhraseMatched={onMatched}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu thu/i }));

    await waitFor(() => {
      expect(recognitionInstance).not.toBeNull();
      expect(recognitionInstance!.lang).toBe('en-GB');
    });

    act(() => {
      recognitionInstance!.onresult?.({
        resultIndex: 0,
        results: {
          length: 1,
          0: {
            isFinal: true,
            length: 1,
            0: { transcript: 'Usually we make a decision quickly to reach a consensus.' },
          },
        },
      });
    });

    await waitFor(() => {
      expect(screen.getByText(/Bản chép lời trực tiếp \(UK\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Trúng 2\/2 cụm/i)).toBeInTheDocument();
      expect(onMatched).toHaveBeenCalledWith('make a decision');
      expect(onMatched).toHaveBeenCalledWith('reach a consensus');
    });

    fireEvent.click(screen.getByRole('button', { name: /Dừng thu/i }));
  });

  it('opens Global Quick Lookup modal via Topbar button, searches vocabulary, saves to SRS, and opens Inspector', async () => {
    useAppStore.setState((s) => ({
      data: { ...s.data, srsByLang: { ...s.data.srsByLang, en: [] } },
    }));
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Tra nhanh Từ điển Tiếng Anh/i }));

    const dialog = await screen.findByRole('dialog', { name: /Tra nhanh Từ điển Tiếng Anh/i });
    const input = within(dialog).getByLabelText(/Ô tìm kiếm từ điển Tiếng Anh/i);
    fireEvent.change(input, { target: { value: 'lucid' } });

    await waitFor(() => {
      expect(within(dialog).getByText('lucid')).toBeInTheDocument();
    });

    // Save to SRS directly from Quick Lookup
    const saveBtns = within(dialog).getAllByRole('button', { name: /Lưu SRS/i });
    fireEvent.click(saveBtns[0]);
    await waitFor(() => {
      expect(within(dialog).getByRole('button', { name: /Đã lưu/i })).toBeInTheDocument();
    });

    // Open Linguistic Inspector and auto-close modal
    const inspectBtns = within(dialog).getAllByRole('button', { name: /Giải phẫu/i });
    fireEvent.click(inspectBtns[0]);
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /Tra nhanh Từ điển Tiếng Anh/i })).not.toBeInTheDocument();
      expect(useAppStore.getState().inspectedVocabId).not.toBeNull();
    });
  });

  it('ships 8 Everyday-Life Roleplay scenarios (3 turns each) and runs interactive turn flow via /foundations?tab=roleplay', async () => {
    expect(EVERYDAY_SCENARIOS.length).toBe(8);
    for (const sc of EVERYDAY_SCENARIOS) {
      expect(sc.turns.length).toBeGreaterThanOrEqual(3);
      for (const turn of sc.turns) {
        expect(turn.targetPhrases.length).toBeGreaterThanOrEqual(2);
      }
    }

    render(
      <MemoryRouter initialEntries={['/foundations?tab=roleplay']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText(/Phòng Nhập Vai Giao Tiếp Đời Sống \(8 Tình huống\)/i)).toBeInTheDocument();
    expect(screen.getByText(/What can I get started for you today/i)).toBeInTheDocument();

    // Reveal native model reply
    fireEvent.click(screen.getByRole('button', { name: /Xem & Nghe câu trả lời chuẩn bản xứ/i }));
    expect(screen.getByText(/CÂU TRẢ LỜI CHUẨN BẢN XỨ/i)).toBeInTheDocument();

    // Advance to Turn 2
    fireEvent.click(screen.getByRole('button', { name: /Lượt tiếp theo \(2\/3\)/i }));
    await waitFor(() => {
      expect(screen.getByText(/Is that for here or to go/i)).toBeInTheDocument();
    });

    // Switch to Scenario 4 (Standup)
    fireEvent.click(screen.getByRole('tab', { name: /LIFE 04/i }));
    await waitFor(() => {
      expect(screen.getByText(/how are things looking on your end/i)).toBeInTheDocument();
    });
  });

  it('computes real consecutive multi-day streak and daily goal progress on EnglishStudyDesk', () => {
    resetEnglishStore({
      [toLocalIso(0)]: 3,
      [toLocalIso(1)]: 4,
      [toLocalIso(2)]: 2,
      [toLocalIso(4)]: 5, // gap at day 3 -> streak should be 3
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText(/Chuỗi 3 ngày/i)).toBeInTheDocument();
    expect(screen.getByText(/Mục tiêu: 3\/5 \(60%\)/i)).toBeInTheDocument();
  });

  it('provides a dedicated English Dictionary tab (/dictionary) with A-Z filter, search, SRS save, and Inspector', async () => {
    useAppStore.setState((s) => ({
      data: { ...s.data, srsByLang: { ...s.data.srsByLang, en: [] } },
    }));

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Click the new "Từ điển" tab in navigation
    const dictLinks = screen.getAllByRole('link', { name: /Từ điển/i });
    expect(dictLinks.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(dictLinks[0]);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Từ điển Tiếng Anh/i })
      ).toBeInTheDocument();
    });

    // Filter by letter L on the A-Z bar
    const alphaBar = screen.getByRole('group', { name: /Lọc từ điển theo chữ cái đầu A đến Z/i });
    fireEvent.click(within(alphaBar).getByRole('button', { name: 'L' }));

    // Search for "lucid"
    const searchInput = screen.getByLabelText(/Tìm trong Từ điển Tiếng Anh/i);
    fireEvent.change(searchInput, { target: { value: 'lucid' } });

    await waitFor(() => {
      expect(screen.getByText('lucid')).toBeInTheDocument();
    });

    // Save to SRS directly from dictionary row
    fireEvent.click(screen.getByRole('button', { name: /Lưu lucid vào SRS/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Đã lưu lucid vào SRS/i })).toBeInTheDocument();
    });

    // Open Linguistic Inspector from dictionary row
    fireEvent.click(screen.getByText('lucid'));
    await waitFor(() => {
      expect(useAppStore.getState().inspectedVocabId).not.toBeNull();
    });
  });

  it('validates public YouTube/Vimeo/MP4 embed URLs safely, covers all 12 units, and embeds custom videos in Video Hub', async () => {
    // 1. Safe URL parsing & XSS rejection
    const ytWatch = parsePublicMediaUrl('https://www.youtube.com/watch?v=gedoSfZvBgE');
    expect(ytWatch?.kind).toBe('youtube');
    expect(ytWatch?.embedUrl).toContain('youtube-nocookie.com/embed/gedoSfZvBgE');

    const ytShort = parsePublicMediaUrl('https://youtu.be/o5qKCEy1gWc?t=10');
    expect(ytShort?.kind).toBe('youtube');
    expect(ytShort?.videoId).toBe('o5qKCEy1gWc');

    const mp4 = parsePublicMediaUrl('https://cdn.example.com/lesson-clip.mp4');
    expect(mp4?.kind).toBe('video');

    expect(parsePublicMediaUrl('javascript:alert(1)')).toBeNull();
    expect(parsePublicMediaUrl('not-a-url')).toBeNull();

    // 2. Every one of the 12 units has a curated visual/video resource
    for (const unit of ENGLISH_LESSONS) {
      expect(getMediaForUnit(unit.id), `Missing video media for ${unit.id}`).not.toBeNull();
    }

    // 3. Render Video Hub via /reader?mode=video, paste custom YouTube URL, and verify live iframe embed
    render(
      <MemoryRouter initialEntries={['/reader?mode=video']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText(/Nhúng Link YouTube \/ Video & Hình Ảnh Công Khai/i)).toBeInTheDocument();

    const urlInput = screen.getByRole('textbox', { name: /^Link YouTube hoặc video công khai$/i });
    const titleInput = screen.getByLabelText(/Tiêu đề video tùy chọn/i);
    fireEvent.change(urlInput, { target: { value: 'https://youtu.be/gedoSfZvBgE' } });
    fireEvent.change(titleInput, { target: { value: 'TED-Ed Sleep Practice' } });
    fireEvent.click(screen.getByRole('button', { name: /Nhúng & Xem/i }));

    await waitFor(() => {
      const iframe = screen.getByTitle('TED-Ed Sleep Practice');
      expect(iframe.tagName).toBe('IFRAME');
      expect(iframe.getAttribute('src')).toContain('youtube-nocookie.com/embed/gedoSfZvBgE');
    });
  });
});
