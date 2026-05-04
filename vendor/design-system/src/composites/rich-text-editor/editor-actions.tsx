'use client';

import { RiAddLine, RiArrowUpLine, RiLoader4Line } from '@remixicon/react';
import * as React from 'react';

import { cn } from '../../lib/utils';
import { useEditorContext } from './editor-context';

/* ─── Send Button ─── */

interface EditorSendButtonProps {
  className?: string;
}

function EditorSendButton({ className }: EditorSendButtonProps) {
  const { submit, isEmpty, isLoading } = useEditorContext();

  return (
    <button
      data-slot="ds-editor-send"
      type="button"
      disabled={isEmpty || isLoading}
      onClick={submit}
      className={cn(
        'ml-auto flex shrink-0 items-center justify-center rounded-[9px] p-1',
        'bg-bg-soft-200 text-text-soft-400',
        'transition-colors duration-150',
        'hover:bg-bg-sub-300 hover:text-text-strong-950',
        'disabled:pointer-events-none disabled:opacity-40',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
        className,
      )}
      aria-label="Send message"
    >
      {isLoading ? (
        <RiLoader4Line className="size-6 animate-spin" aria-hidden="true" />
      ) : (
        <RiArrowUpLine className="size-6" aria-hidden="true" />
      )}
    </button>
  );
}

/* ─── Add Button ─── */

interface EditorAddButtonProps {
  className?: string;
  onClick?: () => void;
}

function EditorAddButton({ className, onClick }: EditorAddButtonProps) {
  return (
    <button
      data-slot="ds-editor-add"
      type="button"
      onClick={onClick}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-[9px] p-1',
        'bg-bg-soft-200 text-text-soft-400',
        'transition-colors duration-150',
        'hover:bg-bg-sub-300 hover:text-text-strong-950',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
        className,
      )}
      aria-label="Add attachment"
    >
      <RiAddLine className="size-6" aria-hidden="true" />
    </button>
  );
}

export { EditorAddButton, type EditorAddButtonProps, EditorSendButton, type EditorSendButtonProps };
