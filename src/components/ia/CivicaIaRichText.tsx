import React from 'react';
import { Info } from 'lucide-react';

type RichBlock =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'callout'; text: string }
  | { type: 'ul'; items: { indent: number; text: string }[] }
  | { type: 'ol'; items: { number: string; indent: number; text: string }[] }
  | { type: 'hr' };

type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'code'; value: string };

const AMOUNT_REGEX = /(\b\d{1,3}(?:[\s\u00A0.,]\d{3})+(?:[.,]\d+)?\s?(?:FCFA|XAF)\b|\b\d+\s?(?:FCFA|XAF)\b)/g;
const IS_AMOUNT_REGEX = /^(?:\d{1,3}(?:[\s\u00A0.,]\d{3})+(?:[.,]\d+)?|\d+)\s?(?:FCFA|XAF)$/;

const LEFT_BOUNDARY_CHARS = new Set([' ', '\t', '(', '[', '«', '"', "'", ':', '>']);
const RIGHT_BOUNDARY_CHARS = new Set([' ', '\t', '.', ',', ';', ':', '!', '?', ')', ']', '»', '"', "'"]);

function isBlank(line: string): boolean {
  return line.trim().length === 0;
}

function isBlockStarter(line: string): boolean {
  const t = line.trim();
  if (!t) return true;
  if (/^#{1,4}\s+/.test(t)) return true;
  if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(t)) return true;
  if (t.startsWith('>')) return true;
  if (/^(?:[*\-•+])\s+/.test(t)) return true;
  if (/^\d+[.)]\s+/.test(t)) return true;
  return false;
}

function extractStandaloneItalicNote(line: string): string | null {
  const t = line.trim();
  if (t.length < 3 || t.startsWith('**') || t.startsWith('* ')) {
    return null;
  }
  if (t.startsWith('*') && t.endsWith('*')) {
    const inner = t.slice(1, -1).trim();
    if (inner && !inner.includes('*')) {
      return inner;
    }
  }
  return null;
}

function parseBlocks(raw: string): RichBlock[] {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const blocks: RichBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) {
      i++;
      continue;
    }

    const trimmed = line.trim();

    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i++;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'callout', text: quoteLines.join(' ').trim() });
      continue;
    }

    const standaloneNote = extractStandaloneItalicNote(trimmed);
    if (standaloneNote) {
      blocks.push({ type: 'callout', text: standaloneNote });
      i++;
      continue;
    }

    if (/^\s*[*\-•+]\s+/.test(line)) {
      const items: { indent: number; text: string }[] = [];
      while (i < lines.length) {
        const m = lines[i].match(/^(\s*)[*\-•+]\s+(.+)$/);
        if (!m) break;
        items.push({
          indent: m[1].length >= 2 ? 1 : 0,
          text: m[2].trim(),
        });
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: { number: string; indent: number; text: string }[] = [];
      while (i < lines.length) {
        const m = lines[i].match(/^(\s*)(\d+)[.)]\s+(.+)$/);
        if (!m) break;
        items.push({
          indent: m[1].length >= 2 ? 1 : 0,
          number: m[2],
          text: m[3].trim(),
        });
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paragraphLines: string[] = [trimmed];
    i++;
    while (i < lines.length && !isBlockStarter(lines[i]) && !extractStandaloneItalicNote(lines[i])) {
      paragraphLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: 'paragraph', text: paragraphLines.join(' ') });
  }

  return blocks;
}

function findClosingItalicIndex(text: string, startAfterStar: number): number {
  for (let j = startAfterStar; j < text.length; j++) {
    if (text[j] !== '*') continue;
    const prev = text[j - 1];
    const next = text[j + 1];
    if (prev === ' ' || prev === '\t' || prev === '*') continue;
    if (next !== undefined && !RIGHT_BOUNDARY_CHARS.has(next)) continue;
    return j;
  }
  return -1;
}

function parseInlineTokens(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let buffer = '';
  let i = 0;

  const flush = () => {
    if (buffer) {
      tokens.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  while (i < text.length) {
    if (text[i] === '`') {
      const close = text.indexOf('`', i + 1);
      if (close > i + 1) {
        flush();
        tokens.push({ type: 'code', value: text.slice(i + 1, close) });
        i = close + 1;
        continue;
      }
    }

    if (text.startsWith('**', i)) {
      const close = text.indexOf('**', i + 2);
      if (close > i + 2) {
        flush();
        tokens.push({ type: 'bold', value: text.slice(i + 2, close) });
        i = close + 2;
        continue;
      }
    }

    if (text.startsWith('__', i)) {
      const close = text.indexOf('__', i + 2);
      if (close > i + 2) {
        flush();
        tokens.push({ type: 'bold', value: text.slice(i + 2, close) });
        i = close + 2;
        continue;
      }
    }

    if (text[i] === '*') {
      const prev = i === 0 ? undefined : text[i - 1];
      const next = text[i + 1];
      const validStart =
        (prev === undefined || LEFT_BOUNDARY_CHARS.has(prev)) &&
        next !== undefined &&
        next !== '*' &&
        next !== ' ' &&
        next !== '\t';
      if (validStart) {
        const close = findClosingItalicIndex(text, i + 1);
        if (close > i + 1) {
          flush();
          tokens.push({ type: 'italic', value: text.slice(i + 1, close) });
          i = close + 1;
          continue;
        }
      }
    }

    buffer += text[i];
    i++;
  }

  flush();
  return tokens;
}

function renderWithCurrencyHighlight(text: string, keyPrefix: string, isBold = false): React.ReactNode {
  const parts = text.split(AMOUNT_REGEX);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    if (IS_AMOUNT_REGEX.test(part)) {
      return (
        <span
          key={`${keyPrefix}-amt-${idx}`}
          className={
            isBold
              ? 'text-emerald-800 font-bold'
              : 'text-emerald-800 font-semibold'
          }
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={`${keyPrefix}-txt-${idx}`}>{part}</React.Fragment>;
  });
}

function renderInline(text: string, keyPrefix: string): React.ReactNode {
  const tokens = parseInlineTokens(text);
  return tokens.map((tok, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (tok.type === 'bold') {
      return (
        <strong key={key} className="font-bold text-indigo-950">
          {renderWithCurrencyHighlight(tok.value, key, true)}
        </strong>
      );
    }
    if (tok.type === 'italic') {
      return (
        <em key={key} className="italic text-slate-600">
          {tok.value}
        </em>
      );
    }
    if (tok.type === 'code') {
      return (
        <code
          key={key}
          className="font-mono text-[0.82em] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-900 border border-indigo-200/80 font-semibold"
        >
          {tok.value}
        </code>
      );
    }
    return <React.Fragment key={key}>{renderWithCurrencyHighlight(tok.value, key)}</React.Fragment>;
  });
}

export interface CivicaIaRichTextProps {
  text: string;
  compact?: boolean;
}

/**
 * Formateur riche XSS-safe des réponses Civica IA (Web).
 * Transforme le Markdown (gras, italique, titres, listes à puces/numérotées, notes, codes, montants FCFA)
 * en typographie lisible avec contraste accessible (>= 4.5:1) sans étoiles brutes.
 */
export const CivicaIaRichText: React.FC<CivicaIaRichTextProps> = ({ text, compact = false }) => {
  if (!text || !text.trim()) return null;

  const blocks = parseBlocks(text);
  const textSizeClass = compact ? 'text-xs' : 'text-[0.8125rem]';

  return (
    <div
      className={`${textSizeClass} leading-[1.55] text-slate-800 [overflow-wrap:anywhere] space-y-2.5 text-left`}
    >
      {blocks.map((block, idx) => {
        if (block.type === 'hr') {
          return <hr key={idx} className="border-slate-200 my-1.5" />;
        }

        if (block.type === 'heading') {
          return (
            <h3
              key={idx}
              className="text-[0.875rem] font-extrabold text-indigo-950 [text-wrap:balance] pt-1 pb-0.5 border-b border-indigo-100"
            >
              {renderInline(block.text, `h-${idx}`)}
            </h3>
          );
        }

        if (block.type === 'callout') {
          return (
            <blockquote
              key={idx}
              className="flex items-start gap-2 rounded-r-xl border-l-4 border-amber-500 bg-amber-50/90 px-3 py-2 text-[0.78rem] leading-[1.5] italic text-amber-950 [text-wrap:pretty]"
            >
              <Info size={14} className="text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{renderInline(block.text, `q-${idx}`)}</span>
            </blockquote>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={idx} className="space-y-1.5 pl-0.5">
              {block.items.map((item, itemIdx) => (
                <li
                  key={itemIdx}
                  className={`flex items-start gap-2 [text-wrap:pretty] ${
                    item.indent > 0 ? 'pl-4' : ''
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-[0.45em] w-1.5 h-1.5 rounded-full shrink-0 ${
                      item.indent > 0 ? 'bg-emerald-600' : 'bg-indigo-600'
                    }`}
                  />
                  <span className="flex-1 min-w-0">
                    {renderInline(item.text, `ul-${idx}-${itemIdx}`)}
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={idx} className="space-y-1.5 pl-0.5">
              {block.items.map((item, itemIdx) => (
                <li
                  key={itemIdx}
                  className={`flex items-start gap-2 [text-wrap:pretty] ${
                    item.indent > 0 ? 'pl-4' : ''
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 min-w-[1.25rem] px-1 py-0.2 rounded-full bg-indigo-100 text-indigo-900 border border-indigo-200 text-[0.6875rem] font-extrabold text-center leading-[1.35] shrink-0"
                  >
                    {item.number}
                  </span>
                  <span className="flex-1 min-w-0">
                    {renderInline(item.text, `ol-${idx}-${itemIdx}`)}
                  </span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className="[text-wrap:pretty]">
            {renderInline(block.text, `p-${idx}`)}
          </p>
        );
      })}
    </div>
  );
};
