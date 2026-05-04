'use client';

import * as React from 'react';
import { Prism as SyntaxHighlighter, type SyntaxHighlighterProps } from 'react-syntax-highlighter';
import { nord, oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Nord palette variant — swap Aurora green (#A3BE8C) strings for muted khaki-yellow.
const NORD_GREEN = '#A3BE8C';
const STRING_YELLOW = '#D8C48C';
const nordCustom = Object.fromEntries(
  Object.entries(nord).map(([key, value]) => {
    if (value && typeof value === 'object' && 'color' in value && (value as { color?: string }).color === NORD_GREEN) {
      return [key, { ...value, color: STRING_YELLOW }];
    }
    return [key, value];
  }),
) as typeof nord;

const THEMES = {
  nord,
  'nord-custom': nordCustom,
  'one-dark': oneDark,
} as const;

export type CodeBlockTheme = keyof typeof THEMES;

export interface CodeBlockProps {
  code: string;
  language?: string;
  theme?: CodeBlockTheme;
  PreTag?: SyntaxHighlighterProps['PreTag'];
  customStyle?: React.CSSProperties;
  codeTagProps?: SyntaxHighlighterProps['codeTagProps'];
  wrapLongLines?: boolean;
}

const DEFAULT_CUSTOM_STYLE: React.CSSProperties = {
  background: 'transparent',
  fontSize: 14,
  lineHeight: 1.6,
  margin: 0,
  padding: 0,
};

const DEFAULT_CODE_TAG_PROPS: SyntaxHighlighterProps['codeTagProps'] = {
  style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace' },
};

export function CodeBlock({
  code,
  language = 'text',
  theme = 'nord-custom',
  PreTag = 'div',
  customStyle = DEFAULT_CUSTOM_STYLE,
  codeTagProps = DEFAULT_CODE_TAG_PROPS,
  wrapLongLines,
}: CodeBlockProps) {
  return (
    <SyntaxHighlighter
      language={language}
      style={THEMES[theme]}
      PreTag={PreTag}
      customStyle={customStyle}
      codeTagProps={codeTagProps}
      wrapLongLines={wrapLongLines}
    >
      {code}
    </SyntaxHighlighter>
  );
}
