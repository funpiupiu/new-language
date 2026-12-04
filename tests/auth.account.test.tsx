import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { AppRoutes } from '@app/App';
import { useAppStore } from '@core/stores/useAppStore';
import { createDefaultAppData } from '@core/repositories/localStorageRepo';
import { resetAuthBackendCache } from '@core/auth/authService';
import {
  DEFAULT_GEMINI_MODEL,
  getStoredGeminiKey,
  getStoredGeminiModel,
  syncGeminiRuntimeFromAccount,
} from '@core/ai/geminiService';

function resetApp() {
  window.localStorage.clear();
  resetAuthBackendCache();
  syncGeminiRuntimeFromAccount(null);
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
    authModalOpen: false,
    currentUser: null,
    authBackendMode: 'local-browser',
    storageWarning: null,
    speechFallbackNotice: null,
    toast: null,
  });
}

describe('Multi-User Login & Isolated Per-Account Progress', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetApp();
    // Simulate static environment (GitHub Pages / local-browser multi-account)
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({}),
    }) as unknown as typeof fetch;
  });

  afterEach(() => {
    window.localStorage.clear();
    resetAuthBackendCache();
    globalThis.fetch = originalFetch;
  });

  it('strictly isolates progress between User A, User B, and Guest and rejects wrong passwords', async () => {
    // 1. Register User A and complete Unit 01 + Unit 02
    const regA = await useAppStore.getState().registerAccount({
      username: 'alice',
      displayName: 'Alice Nguyen',
      password: 'password123',
      carryGuestProgress: false,
    });
    expect(regA.ok).toBe(true);
    expect(useAppStore.getState().currentUser?.username).toBe('alice');

    useAppStore.getState().setActiveLang('en');
    useAppStore.getState().markLessonCompleted('en-b1-u1', 100);
    useAppStore.getState().markLessonCompleted('en-b1-u2', 90);
    expect(useAppStore.getState().data.completedLessonsByLang.en).toEqual(['en-b1-u1', 'en-b1-u2']);

    // 2. Logout User A -> Guest has 0 completed English lessons
    await useAppStore.getState().logoutAccount();
    expect(useAppStore.getState().currentUser).toBeNull();
    expect(useAppStore.getState().data.completedLessonsByLang.en).toEqual([]);

    // 3. Register User B -> User B is completely isolated from User A
    const regB = await useAppStore.getState().registerAccount({
      username: 'bob',
      displayName: 'Bob Tran',
      password: 'secret456',
      carryGuestProgress: false,
    });
    expect(regB.ok).toBe(true);
    expect(useAppStore.getState().data.completedLessonsByLang.en).toEqual([]);

    // 4. Logout User B and try logging in as User A with wrong password -> fails
    await useAppStore.getState().logoutAccount();
    const badLogin = await useAppStore.getState().loginAccount({
      username: 'alice',
      password: 'wrongpassword',
    });
    expect(badLogin.ok).toBe(false);
    expect(useAppStore.getState().currentUser).toBeNull();

    // 5. Login as User A with correct password -> restores Alice's 2 completed units!
    const goodLogin = await useAppStore.getState().loginAccount({
      username: 'alice',
      password: 'password123',
    });
    expect(goodLogin.ok).toBe(true);
    expect(useAppStore.getState().currentUser?.displayName).toBe('Alice Nguyen');
    expect(useAppStore.getState().data.completedLessonsByLang.en).toEqual(['en-b1-u1', 'en-b1-u2']);
  });

  it('registers, displays personal stats dashboard, updates display name, and logs out via AuthAccountModal UI', async () => {
    // Seed 1 completed unit in Guest before registering with carryGuestProgress
    useAppStore.getState().markLessonCompleted('en-b1-u1', 100);

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Open modal from Topbar login button
    const loginBtns = screen.getAllByRole('button', { name: /Đăng nhập tài khoản/i });
    fireEvent.click(loginBtns[0]);

    const dialog = await screen.findByRole('dialog', { name: /Đăng nhập hoặc Đăng ký Tài khoản/i });
    fireEvent.click(within(dialog).getByRole('button', { name: /Đăng ký mới/i }));

    fireEvent.change(within(dialog).getByLabelText(/Tên hiển thị/i), { target: { value: 'Minh Anh' } });
    fireEvent.change(within(dialog).getByLabelText(/Tên đăng nhập/i), { target: { value: 'minhanh' } });
    fireEvent.change(within(dialog).getByLabelText(/Mật khẩu/i), { target: { value: 'secure789' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /Tạo tài khoản & Lưu tiến trình/i }));

    await waitFor(() => {
      expect(useAppStore.getState().currentUser?.username).toBe('minhanh');
      // Guest progress carried over cleanly!
      expect(useAppStore.getState().data.completedLessonsByLang.en).toContain('en-b1-u1');
    });

    // Re-open account dashboard and verify personal stats + logout
    const accountBtns = screen.getAllByRole('button', { name: /Minh Anh/i });
    fireEvent.click(accountBtns[0]);

    const dashboard = await screen.findByRole('dialog', { name: /Quản lý Tài khoản Cá nhân/i });
    expect(within(dashboard).getByText('@minhanh')).toBeInTheDocument();
    expect(within(dashboard).getByText('1/12 Unit')).toBeInTheDocument();

    fireEvent.click(within(dashboard).getByRole('button', { name: /Đăng xuất/i }));
    await waitFor(() => {
      expect(useAppStore.getState().currentUser).toBeNull();
    });
  });

  it('isolates Gemini API Key and selected model strictly per logged-in account', async () => {
    // Register Account A and save Account A's Gemini Key + Model
    const regA = await useAppStore.getState().registerAccount({
      username: 'user_a',
      displayName: 'User A',
      password: 'passwordA',
      carryGuestProgress: false,
    });
    expect(regA.ok).toBe(true);
    useAppStore.getState().updateAiSettings({
      geminiApiKey: 'AIzaSyAccountAKey',
      geminiModel: 'gemini-2.5-pro',
    });
    expect(getStoredGeminiKey()).toBe('AIzaSyAccountAKey');
    expect(getStoredGeminiModel()).toBe('gemini-2.5-pro');

    // Logout -> Guest must NOT inherit Account A's key or model
    await useAppStore.getState().logoutAccount();
    expect(getStoredGeminiKey()).toBe('');
    expect(getStoredGeminiModel()).toBe(DEFAULT_GEMINI_MODEL);

    // Register Account B and save Account B's separate Gemini Key + Model
    const regB = await useAppStore.getState().registerAccount({
      username: 'user_b',
      displayName: 'User B',
      password: 'passwordB',
      carryGuestProgress: false,
    });
    expect(regB.ok).toBe(true);
    expect(getStoredGeminiKey()).toBe('');
    useAppStore.getState().updateAiSettings({
      geminiApiKey: 'AIzaSyAccountBKey',
      geminiModel: 'gemini-2.0-flash',
    });
    expect(getStoredGeminiKey()).toBe('AIzaSyAccountBKey');
    expect(getStoredGeminiModel()).toBe('gemini-2.0-flash');

    // Log back into Account A -> Account A's Gemini Key + Model are restored
    await useAppStore.getState().logoutAccount();
    const loginA = await useAppStore.getState().loginAccount({
      username: 'user_a',
      password: 'passwordA',
    });
    expect(loginA.ok).toBe(true);
    expect(getStoredGeminiKey()).toBe('AIzaSyAccountAKey');
    expect(getStoredGeminiModel()).toBe('gemini-2.5-pro');
  });
});
