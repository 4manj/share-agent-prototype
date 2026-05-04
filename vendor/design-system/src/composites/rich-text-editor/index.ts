/* Root */
export { RichTextEditor, type RichTextEditorProps, type RichTextEditorRef } from './rich-text-editor';

/* Sub-components (also available as RichTextEditor.Content, etc.) */
export {
  EditorAddButton,
  type EditorAddButtonProps,
  EditorSendButton,
  type EditorSendButtonProps,
} from './editor-actions';
export { EditorContent, type EditorContentProps } from './editor-content';
export { EditorToolbar, type EditorToolbarProps } from './editor-toolbar';

/* Context */
export { useEditorContext } from './editor-context';

/* Theme */
export { editorTheme } from './editor-theme';

/* Plugins */
export { ImagePastePlugin } from './plugins/image-paste-plugin';
export { SubmitOnEnterPlugin } from './plugins/submit-on-enter-plugin';

/* Nodes */
export { $createMentionNode, $isMentionNode, MentionNode, type SerializedMentionNode } from './nodes';
