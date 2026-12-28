import { marked } from 'marked';
import DOMPurify from 'dompurify';

export function renderSafeMarkdown(md: string): string {
  const raw = marked.parse(md || '', { async: false }) as string;
  return DOMPurify.sanitize(raw);
}
