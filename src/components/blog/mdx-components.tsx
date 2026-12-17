'use client';

import { useRef, useState } from 'react';
import type { ReactNode } from 'react';

/**
 * Larger lead paragraph for the opening line of a post. Rendered as a div (not a
 * p) because MDX wraps the inner text in its own <p>, and <p><p> is invalid.
 */
function Lead({ children }: { children: ReactNode }) {
  return <div className="grs-lead">{children}</div>;
}

const CALLOUTS = {
  note: { label: 'Note', icon: '◆' },
  tip: { label: 'Tip', icon: '✦' },
  warning: { label: 'Warning', icon: '▲' },
} as const;

type CalloutVariant = keyof typeof CALLOUTS;

/** Admonition block: note / tip / warning. */
function Callout({
  type = 'note',
  title,
  children,
}: {
  type?: CalloutVariant;
  title?: string;
  children: ReactNode;
}) {
  const c = CALLOUTS[type] ?? CALLOUTS.note;
  return (
    <div className="grs-callout" data-variant={type}>
      <div className="grs-callout-head">
        <span aria-hidden>{c.icon}</span>
        <span>{c.label}</span>
      </div>
      {title && <div className="grs-callout-title">{title}</div>}
      <div className="grs-callout-body">{children}</div>
    </div>
  );
}

/** Heading with id (from rehype-slug) and a faint hover `#` anchor that copies the section URL. */
function H2({ id, children }: { id?: string; children?: ReactNode }) {
  const copy = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!id) return;
    navigator.clipboard?.writeText(`${location.href.split('#')[0]}#${id}`).catch(() => undefined);
  };
  return (
    <h2 id={id} className="grs-h2">
      {children}
      {id && (
        <a href={`#${id}`} onClick={copy} className="grs-anchor" aria-label="Link to this section">
          #
        </a>
      )}
    </h2>
  );
}

function H3({ id, children }: { id?: string; children?: ReactNode }) {
  return (
    <h3 id={id} className="grs-h3">
      {children}
    </h3>
  );
}

/** Code block figure with a copy button that reads its own rendered code text. */
function CodeFigure(props: React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);

  // Only enhance rehype-pretty-code figures; pass others through untouched.
  const isCode = 'data-rehype-pretty-code-figure' in props;
  if (!isCode) return <figure {...props} />;

  const copy = () => {
    const code = ref.current?.querySelector('code');
    if (!code) return;
    navigator.clipboard
      ?.writeText(code.textContent ?? '')
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => undefined);
  };

  return (
    <figure {...props} ref={ref as React.Ref<HTMLElement>}>
      <button className="grs-code-copy" data-copied={copied ? '1' : '0'} onClick={copy} aria-label="Copy code">
        {copied ? '✓ copied' : '⧉ copy'}
      </button>
      {props.children}
    </figure>
  );
}

export const mdxComponents = {
  Lead,
  Callout,
  h2: H2,
  h3: H3,
  figure: CodeFigure,
};
