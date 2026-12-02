import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { ModalDialog } from '@ds/primitives/ModalDialog';
import { Kbd } from '@ds/primitives/Kbd';
import { Button } from '@ds/primitives/Button';
import { useAppStore } from '@core/stores/useAppStore';

const SHORTCUTS = [
  { key: 'P', desc: 'Ẩn / hiện Pinyin (Trung) hoặc phiên âm IPA (Anh)' },
  { key: 'T', desc: 'Bật / tắt màu Thanh điệu (Trung) hoặc đánh dấu Collocations (Anh)' },
  { key: 'V', desc: 'Ẩn / hiện bản dịch Tiếng Việt từng đoạn' },
  { key: 'Space', desc: 'Lật thẻ SRS khi đang ở phòng Ôn tập' },
  { key: '1 – 4', desc: 'Đánh giá thẻ SRS (1 Quên · 2 Khó · 3 Tốt · 4 Dễ)' },
  { key: 'Esc', desc: 'Đóng bảng Giải phẫu Ngôn ngữ hoặc chế độ Zen' },
  { key: '?', desc: 'Mở bảng Phím tắt & Sao lưu dữ liệu' },
];

export function ShortcutsModal() {
  const open = useAppStore((s) => s.shortcutsOpen);
  const setShortcutsOpen = useAppStore((s) => s.setShortcutsOpen);
  const exportBackupJson = useAppStore((s) => s.exportBackupJson);
  const importBackupJson = useAppStore((s) => s.importBackupJson);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `new-language-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importBackupJson(text);
    if (!res.ok) {
      setImportError(res.error ?? 'Tệp sao lưu không hợp lệ.');
    } else {
      setImportError(null);
      setShortcutsOpen(false);
    }
    e.target.value = '';
  };

  return (
    <ModalDialog
      open={open}
      onClose={() => {
        setImportError(null);
        setShortcutsOpen(false);
      }}
      title="Phím tắt & Quản trị Dữ liệu"
      subtitle="Điều khiển bàn học không cần chuột và bảo toàn tiến độ học cục bộ."
    >
      <div className="space-y-6">
        <section>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)] mb-3">
            Phím tắt Toàn cục
          </h2>
          <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-[8px] bg-[var(--bg-canvas)]">
            {SHORTCUTS.map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-[13.5px]">
                <span className="text-[var(--text-secondary)]">{item.desc}</span>
                <Kbd>{item.key}</Kbd>
              </div>
            ))}
          </div>
        </section>

        <section className="pt-5 border-t border-[var(--border-subtle)]">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)] mb-2">
            Sao lưu & Khôi phục Tiến độ (JSON)
          </h2>
          <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed mb-3.5">
            Ở Giai đoạn 1, toàn bộ tiến độ bài học, thẻ SRS và cấu hình hiển thị được lưu riêng theo từng ngôn ngữ ngay trên trình duyệt của bạn. Bạn có thể xuất tệp JSON bất cứ lúc nào.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" onClick={handleExport}>
              <Download className="w-4 h-4" strokeWidth={1.5} />
              <span>Xuất bản sao lưu (.json)</span>
            </Button>
            <Button variant="subtle" onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-4 h-4" strokeWidth={1.5} />
              <span>Khôi phục từ tệp</span>
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
          {importError && (
            <p className="mt-2.5 text-[12.5px] text-[var(--semantic-danger)]">{importError}</p>
          )}
        </section>
      </div>
    </ModalDialog>
  );
}
