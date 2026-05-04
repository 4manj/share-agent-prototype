import type { EditorThemeClasses } from 'lexical';

/**
 * Lexical theme using DS tokens and Tailwind classes.
 * Kept minimal — only text formatting, paragraphs, and structural elements.
 * Consumers can extend by spreading: `{ ...editorTheme, ...customTheme }`.
 */
export const editorTheme: EditorThemeClasses = {
  ltr: 'text-left',
  paragraph: 'leading-relaxed',
  rtl: 'text-right',
  text: {
    bold: 'font-bold',
    code: 'rounded bg-bg-soft-200 px-1 py-0.5 font-mono text-[0.9em]',
    italic: 'italic',
    strikethrough: 'line-through',
    underline: 'underline',
    underlineStrikethrough: 'underline line-through',
  },
};
