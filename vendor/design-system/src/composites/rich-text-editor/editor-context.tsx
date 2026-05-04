'use client';

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $createParagraphNode,
  $createRangeSelection,
  $createTextNode,
  $getRoot,
  $setSelection,
  type LexicalEditor,
} from 'lexical';
import * as React from 'react';

/* ─── Ref ─── */

export interface RichTextEditorRef {
  blur: () => void;
  clear: () => void;
  focus: () => void;
  getEditor: () => LexicalEditor;
  getTextContent: () => string;
  insertText: (text: string) => void;
}

/* ─── Context ─── */

export interface EditorContextValue {
  clear: () => void;
  isEmpty: boolean;
  isLoading: boolean;
  submit: () => void;
}

const EditorContext = React.createContext<EditorContextValue | null>(null);

export function useEditorContext() {
  const ctx = React.useContext(EditorContext);
  if (!ctx) throw new Error('useEditorContext must be used within <RichTextEditor>');
  return ctx;
}

/* ─── Provider ─── */

interface EditorProviderProps {
  children: React.ReactNode;
  editorRef?: React.Ref<RichTextEditorRef>;
  isLoading: boolean;
  onSubmit?: (text: string) => void;
}

export function EditorProvider({ children, editorRef, isLoading, onSubmit }: EditorProviderProps) {
  const [editor] = useLexicalComposerContext();
  const [isEmpty, setIsEmpty] = React.useState(true);
  const onSubmitRef = React.useRef(onSubmit);
  onSubmitRef.current = onSubmit;

  React.useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        setIsEmpty($getRoot().getTextContent().trim().length === 0);
      });
    });
  }, [editor]);

  const clear = React.useCallback(() => {
    editor.update(() => {
      $getRoot().clear();
    });
  }, [editor]);

  const submit = React.useCallback(() => {
    const text = editor.getEditorState().read(() => $getRoot().getTextContent());
    if (text.trim().length > 0) {
      onSubmitRef.current?.(text);
    }
  }, [editor]);

  React.useImperativeHandle(editorRef, () => ({
    blur: () => editor.blur(),
    clear,
    focus: () => editor.focus(),
    getEditor: () => editor,
    getTextContent: () => editor.getEditorState().read(() => $getRoot().getTextContent()),
    insertText: (text: string) => {
      editor.update(() => {
        const root = $getRoot();
        root.clear();
        const paragraph = $createParagraphNode();
        const textNode = $createTextNode(text);
        paragraph.append(textNode);
        root.append(paragraph);
        const selection = $createRangeSelection();
        const key = textNode.getKey();
        selection.anchor.set(key, text.length, 'text');
        selection.focus.set(key, text.length, 'text');
        $setSelection(selection);
      });
      editor.focus();
    },
  }));

  const value = React.useMemo<EditorContextValue>(
    () => ({ clear, isEmpty, isLoading, submit }),
    [clear, isEmpty, isLoading, submit],
  );

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}
