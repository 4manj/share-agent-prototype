'use client';

import { type InitialConfigType, LexicalComposer } from '@lexical/react/LexicalComposer';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import * as React from 'react';

import { cn } from '../../lib/utils';
import { EditorAddButton } from './editor-actions';
import { EditorSendButton } from './editor-actions';
import { EditorContent } from './editor-content';
import { EditorProvider, type RichTextEditorRef } from './editor-context';
import { editorTheme } from './editor-theme';
import { EditorToolbar } from './editor-toolbar';
import { SubmitOnEnterPlugin } from './plugins/submit-on-enter-plugin';

/* ─── Props ─── */

interface RichTextEditorProps {
  children: React.ReactNode;
  className?: string;
  isLoading?: boolean;
  namespace?: string;
  nodes?: InitialConfigType['nodes'];
  onError?: (error: Error) => void;
  onSubmit?: (text: string) => void;
  submitOnEnter?: boolean;
  /** Skip the outer halo + drifting gradient ring. Use for compact/thread surfaces. */
  plain?: boolean;
}

/* ─── Component ─── */

const RichTextEditorRoot = React.forwardRef<RichTextEditorRef, RichTextEditorProps>(function RichTextEditor(
  {
    children,
    className,
    isLoading = false,
    namespace = 'ds-editor',
    nodes = [],
    onError,
    onSubmit,
    submitOnEnter = true,
    plain = false,
  },
  ref,
) {
  const initialConfig: InitialConfigType = React.useMemo(
    () => ({
      namespace,
      nodes,
      onError: onError ?? ((error) => console.error('[RichTextEditor]', error)),
      theme: editorTheme,
    }),
    // Config should only be created once
    [],
  );

  const outerClassName = plain
    ? cn('w-full overflow-hidden rounded-xl p-px transition-colors duration-200', className)
    : cn(
        // Whole-pixel padding avoids sub-pixel rounding where 0.5px renders as 1px on
        // some edges and 0px on others, which would mask the ::before gradient ring
        // on bottom/right depending on DPR. No overflow-hidden on the outer so
        // position:fixed descendants (e.g. the slash-command popup) aren't clipped.
        'relative isolate w-full rounded-xl p-px',
        // Outer halo — swells in with a subtle spring on focus-within.
        'shadow-[0_0_0_0_var(--color-primary-base)]',
        'transition-[box-shadow] duration-[520ms] ease-[cubic-bezier(0.34,1.4,0.64,1)]',
        // 'focus-within:shadow-[0_0_22px_-6px_color-mix(in_srgb,var(--color-primary-base)_28%,transparent)]',
        // Drifting pink gradient on the 1px border ring (via ::before so opacity
        // doesn't cascade to the editor content).
        'before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-xl',
        'before:bg-[linear-gradient(120deg,var(--color-primary-dark)_0%,var(--color-primary-base)_30%,var(--color-primary-light)_50%,var(--color-primary-base)_70%,var(--color-primary-dark)_100%)]',
        'before:bg-[length:260%_260%]',
        'before:opacity-50',
        'before:animate-[ds-editor-drift_6s_ease-in-out_infinite]',
        'before:transition-opacity before:duration-[520ms] before:ease-[cubic-bezier(0.34,1.4,0.64,1)]',
        // 'focus-within:before:opacity-0',
        className,
      );

  const innerClassName =
    'relative overflow-hidden rounded-[calc(var(--radius-xl)_-_1px)] bg-bg-weak-25 border border-stroke-soft-200';

  return (
    <div data-slot="ds-editor" className={outerClassName}>
      <div className={innerClassName}>
        <LexicalComposer initialConfig={initialConfig}>
          <EditorProvider editorRef={ref} isLoading={isLoading} onSubmit={onSubmit}>
            <HistoryPlugin />
            {submitOnEnter && <SubmitOnEnterPlugin />}
            {children}
          </EditorProvider>
        </LexicalComposer>
      </div>
    </div>
  );
});

/* ─── Compound Component ─── */

export const RichTextEditor = Object.assign(RichTextEditorRoot, {
  AddButton: EditorAddButton,
  Content: EditorContent,
  SendButton: EditorSendButton,
  Toolbar: EditorToolbar,
});

export type { RichTextEditorProps, RichTextEditorRef };
