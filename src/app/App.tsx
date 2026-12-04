import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAppStore } from '@core/stores/useAppStore';
import { StudyDeskPage } from '@app/pages/StudyDeskPage';
import { GradedReaderPage } from '@app/pages/GradedReaderPage';
import { LessonStudioPage } from '@app/pages/LessonStudioPage';
import { FoundationsPreviewPage } from '@app/pages/FoundationsPreviewPage';
import { ReviewPreviewPage } from '@app/pages/ReviewPreviewPage';
import { EnglishCheckpointExamView } from '@langs/english/views/EnglishCheckpointExamView';
import { EnglishDictionaryView } from '@langs/english/views/EnglishDictionaryView';
import { AiTutorPage } from '@app/pages/AiTutorPage';

export function AppRoutes() {
  const hydrate = useAppStore((s) => s.hydrate);
  const togglePinyin = useAppStore((s) => s.togglePinyin);
  const toggleToneColors = useAppStore((s) => s.toggleToneColors);
  const toggleTranslation = useAppStore((s) => s.toggleTranslation);
  const inspectVocab = useAppStore((s) => s.inspectVocab);
  const setZenMode = useAppStore((s) => s.setZenMode);
  const setShortcutsOpen = useAppStore((s) => s.setShortcutsOpen);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === 'p') {
        e.preventDefault();
        togglePinyin();
      } else if (key === 't') {
        e.preventDefault();
        toggleToneColors();
      } else if (key === 'v') {
        e.preventDefault();
        toggleTranslation();
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
      } else if (e.key === 'Escape') {
        inspectVocab(null);
        setZenMode(false);
      }
    };

    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, [togglePinyin, toggleToneColors, toggleTranslation, inspectVocab, setZenMode, setShortcutsOpen]);

  return (
    <Routes>
      <Route path="/" element={<StudyDeskPage />} />
      <Route path="/foundations" element={<FoundationsPreviewPage />} />
      <Route path="/lessons" element={<LessonStudioPage />} />
      <Route path="/reader" element={<GradedReaderPage />} />
      <Route path="/dictionary" element={<EnglishDictionaryView />} />
      <Route path="/review" element={<ReviewPreviewPage />} />
      <Route path="/ai" element={<AiTutorPage />} />
      <Route path="/exam" element={<EnglishCheckpointExamView />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  const routerBase =
    import.meta.env.BASE_URL === '/'
      ? undefined
      : import.meta.env.BASE_URL.replace(/\/$/, '');

  return (
    <BrowserRouter basename={routerBase}>
      <AppRoutes />
    </BrowserRouter>
  );
}
