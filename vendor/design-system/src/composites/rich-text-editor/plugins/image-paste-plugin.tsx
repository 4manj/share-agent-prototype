'use client';

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { COMMAND_PRIORITY_LOW, PASTE_COMMAND } from 'lexical';
import { useEffect, useRef } from 'react';

/**
 * Detects image paste from clipboard and calls `onImagePaste` with the File.
 * The consumer is responsible for uploading and preview — this plugin only handles detection.
 */
interface ImagePastePluginProps {
  onImagePaste: (file: File) => void;
}

export function ImagePastePlugin({ onImagePaste }: ImagePastePluginProps) {
  const [editor] = useLexicalComposerContext();
  const onImagePasteRef = useRef(onImagePaste);
  onImagePasteRef.current = onImagePaste;

  useEffect(() => {
    return editor.registerCommand(
      PASTE_COMMAND,
      (event: ClipboardEvent) => {
        const items = event.clipboardData?.items;
        if (!items) return false;

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) {
              event.preventDefault();
              onImagePasteRef.current(file);
              return true;
            }
          }
        }

        return false;
      },
      COMMAND_PRIORITY_LOW,
    );
  }, [editor]);

  return null;
}
