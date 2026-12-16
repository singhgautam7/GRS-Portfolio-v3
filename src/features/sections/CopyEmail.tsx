'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SITE } from '@/lib/site';
import s from './sections.module.css';

export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outline"
      size="md"
      className={s.copy}
      data-copied={copied}
      onClick={() => {
        void navigator.clipboard?.writeText(SITE.email).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
    >
      <span className={s.copyIcon} aria-hidden>
        <Copy size={16} />
        <Check size={16} />
      </span>
      <span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
    </Button>
  );
}
