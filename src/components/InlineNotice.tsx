import type { Notice } from '../lib/types';

type InlineNoticeProps = {
  notice: Notice;
};

const TONE_CONFIG: Record<Notice['tone'], { ledClass: string; bg: string; text: string; border: string }> = {
  info:    { ledClass: 'led', bg: '#0d1f2d', text: '#7ab8d4', border: '#1a3a50' },
  success: { ledClass: 'led led-green', bg: '#0d1e14', text: '#4a8a6a', border: '#1a3a28' },
  warning: { ledClass: 'led led-amber', bg: '#1e1a0a', text: '#c4a44a', border: '#3a2e0a' },
  error:   { ledClass: 'led led-red', bg: '#1e0d0a', text: '#e8734a', border: '#3a1e14' },
};

export function InlineNotice({ notice }: InlineNoticeProps) {
  const cfg = TONE_CONFIG[notice.tone];
  return (
    <div
      className="flex items-center gap-3 rounded px-4 py-3 text-sm"
      style={{
        background: cfg.bg,
        color: cfg.text,
        border: `1px solid ${cfg.border}`,
        boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.5)',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.75rem',
      }}
    >
      <span className={cfg.ledClass} style={{ flexShrink: 0 }} />
      {notice.message}
    </div>
  );
}
