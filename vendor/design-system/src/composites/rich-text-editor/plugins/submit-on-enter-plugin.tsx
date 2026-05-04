'use client';

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { COMMAND_PRIORITY_LOW, KEY_ENTER_COMMAND } from 'lexical';
import { useEffect } from 'react';

import { useEditorContext } from '../editor-context';

/**
 * Submits the editor content on Enter. Shift+Enter inserts a new line.
 *
 * This plugin is included by default in RichTextEditor when `submitOnEnter` is true.
 * It can also be used standalone if you need custom behavior.
 */
export function SubmitOnEnterPlugin() {
  const [editor] = useLexicalComposerContext();
  const { submit } = useEditorContext();

  useEffect(() => {
    return editor.registerCommand(
      KEY_ENTER_COMMAND,
      (event: KeyboardEvent | null) => {
        if (event?.shiftKey) return false;
        event?.preventDefault();
        submit();
        return true;
      },
      COMMAND_PRIORITY_LOW,
    );
  }, [editor, submit]);

  return null;
}
