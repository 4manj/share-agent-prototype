'use client';

import { ContentEditable as LexicalContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import * as React from 'react';

import { cn } from '../../lib/utils';

interface EditorContentProps {
  className?: string;
  maxHeight?: string;
  minHeight?: string;
  placeholder?: string;
  placeholderClassName?: string;
}

function EditorContent({
  className,
  maxHeight = '15rem',
  minHeight,
  placeholder = 'Type a message...',
  placeholderClassName,
}: EditorContentProps) {
  return (
    <div className="relative">
      <RichTextPlugin
        contentEditable={
          <LexicalContentEditable
            data-slot="ds-editor-content"
            spellCheck={false}
            aria-placeholder={placeholder}
            className={cn(
              'relative block w-full overflow-y-auto px-3 py-3 leading-6 text-text-strong-950',
              'outline-none',
              'selection:bg-primary-base/20',
              className,
            )}
            style={{ maxHeight, minHeight }}
            placeholder={
              <div
                className={cn(
                  'pointer-events-none absolute left-3 top-3 select-none truncate',
                  'font-[430] leading-6 tracking-[-0.09px] text-text-soft-400',
                  placeholderClassName,
                )}
              >
                {placeholder}
              </div>
            }
          />
        }
        ErrorBoundary={LexicalErrorBoundary}
      />
    </div>
  );
}

export { EditorContent, type EditorContentProps };
