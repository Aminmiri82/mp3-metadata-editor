import type { Notice } from '../lib/types';

type InlineNoticeProps = {
  notice: Notice;
};

const TONE_STYLES: Record<Notice['tone'], string> = {
  info: 'border-sky-200 bg-sky-50 text-sky-900',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  error: 'border-rose-200 bg-rose-50 text-rose-900'
};

export function InlineNotice({ notice }: InlineNoticeProps) {
  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm ${TONE_STYLES[notice.tone]}`}>
      {notice.message}
    </div>
  );
}
