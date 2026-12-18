import { Paperclip, Plus, Trash2 } from 'lucide-react';
import type { NoticeAttachment } from '../types/attendance';

interface AttachmentFieldsEditorProps {
  idPrefix: string;
  attachments: NoticeAttachment[];
  onChange: (next: NoticeAttachment[]) => void;
}

export function AttachmentFieldsEditor({
  idPrefix,
  attachments,
  onChange,
}: AttachmentFieldsEditorProps) {
  const handleAdd = () => {
    if (attachments.length >= 5) return;
    onChange([
      ...attachments,
      { id: `att-${Date.now()}-${attachments.length + 1}`, name: '', url: '', type: 'PDF' },
    ]);
  };

  const handleUpdate = (idx: number, patch: Partial<NoticeAttachment>) => {
    onChange(attachments.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const handleRemove = (idx: number) => {
    onChange(attachments.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2.5 pt-1">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sub)]">
          <Paperclip className="w-3.5 h-3.5 text-[var(--muted)]" aria-hidden="true" />
          <span>Attachments (optional, max 5 links)</span>
        </span>
        {attachments.length < 5 && (
          <button
            type="button"
            onClick={handleAdd}
            className="text-xs font-semibold text-[var(--accent-ink)] inline-flex items-center gap-1 cursor-pointer hover:underline underline-offset-2"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Link</span>
          </button>
        )}
      </div>

      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((att, idx) => (
            <div key={att.id} className="ios-well p-3 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  id={`${idPrefix}-att-name-${idx}`}
                  type="text"
                  maxLength={100}
                  value={att.name}
                  onChange={(e) => handleUpdate(idx, { name: e.target.value })}
                  placeholder="Label (e.g. Exam Timetable PDF)"
                  aria-label={`Attachment ${idx + 1} label`}
                  className="ios-input flex-1 px-3 py-1.5 text-xs"
                />
                <select
                  value={att.type || 'Link'}
                  onChange={(e) => handleUpdate(idx, { type: e.target.value })}
                  aria-label={`Attachment ${idx + 1} type`}
                  className="ios-input w-24 px-2 py-1.5 text-xs"
                >
                  <option value="PDF">PDF</option>
                  <option value="Doc">Doc</option>
                  <option value="Image">Image</option>
                  <option value="Link">Link</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove attachment ${idx + 1}`}
                  className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] p-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <input
                id={`${idPrefix}-att-url-${idx}`}
                type="url"
                maxLength={500}
                value={att.url}
                onChange={(e) => handleUpdate(idx, { url: e.target.value })}
                placeholder="https://example.com/document.pdf"
                aria-label={`Attachment ${idx + 1} URL`}
                className="ios-input w-full px-3 py-1.5 text-xs font-mono-tabular"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
