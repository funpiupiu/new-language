import { useAppStore } from '@core/stores/useAppStore';
import { LinguisticInspector } from '@langs/chinese/components/LinguisticInspector';
import { EnglishLinguisticInspector } from '@langs/english/components/EnglishLinguisticInspector';

export function InspectorSlot() {
  const activeLang = useAppStore((s) => s.data.activeLang);

  if (activeLang === 'en') {
    return <EnglishLinguisticInspector />;
  }

  if (activeLang === 'zh') {
    return <LinguisticInspector />;
  }

  return null;
}
