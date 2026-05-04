import {
  $applyNodeReplacement,
  type DOMConversionMap,
  type DOMConversionOutput,
  type DOMExportOutput,
  type EditorConfig,
  type LexicalNode,
  type NodeKey,
  type SerializedTextNode,
  type Spread,
  TextNode,
} from 'lexical';

/**
 * Generic MentionNode — extends TextNode to render as styled inline text.
 *
 * Use for @mentions, $tokens, /commands, or any trigger-based inline reference.
 * Stores a `mentionType` and optional `data` payload for downstream processing.
 *
 * Example:
 *   const node = $createMentionNode('user', '@alice', { id: '123' });
 *   const node = $createMentionNode('token', '$SOL', { address: '...' });
 */

export type SerializedMentionNode = Spread<
  {
    data?: Record<string, unknown>;
    mentionName: string;
    mentionType: string;
  },
  SerializedTextNode
>;

export class MentionNode extends TextNode {
  __data?: Record<string, unknown>;
  __mentionName: string;
  __mentionType: string;

  static clone(node: MentionNode): MentionNode {
    return new MentionNode(node.__mentionType, node.__mentionName, node.__data, node.__text, node.__key);
  }

  static getType(): string {
    return 'mention';
  }

  static importDOM(): DOMConversionMap | null {
    return {
      span: (domNode: HTMLElement) => {
        if (!domNode.hasAttribute('data-lexical-mention')) return null;
        return {
          conversion: convertMentionElement,
          priority: 1,
        };
      },
    };
  }

  static importJSON(serialized: SerializedMentionNode): MentionNode {
    return $createMentionNode(serialized.mentionType, serialized.mentionName, serialized.data);
  }

  constructor(mentionType: string, mentionName: string, data?: Record<string, unknown>, text?: string, key?: NodeKey) {
    super(text ?? mentionName, key);
    this.__mentionType = mentionType;
    this.__mentionName = mentionName;
    this.__data = data;
  }

  canInsertTextAfter(): boolean {
    return false;
  }

  canInsertTextBefore(): boolean {
    return false;
  }

  createDOM(config: EditorConfig): HTMLElement {
    const dom = super.createDOM(config);
    dom.className = 'ds-mention';
    dom.setAttribute('data-lexical-mention', '');
    dom.setAttribute('data-mention-type', this.__mentionType);
    dom.spellcheck = false;
    return dom;
  }

  exportDOM(): DOMExportOutput {
    const element = document.createElement('span');
    element.setAttribute('data-lexical-mention', '');
    element.setAttribute('data-mention-type', this.__mentionType);
    element.textContent = this.__text;
    return { element };
  }

  exportJSON(): SerializedMentionNode {
    return {
      ...super.exportJSON(),
      data: this.__data,
      mentionName: this.__mentionName,
      mentionType: this.__mentionType,
      type: 'mention',
      version: 1,
    };
  }

  getData(): Record<string, unknown> | undefined {
    return this.__data;
  }

  getMentionName(): string {
    return this.__mentionName;
  }

  getMentionType(): string {
    return this.__mentionType;
  }

  isTextEntity(): boolean {
    return true;
  }
}

function convertMentionElement(domNode: HTMLElement): DOMConversionOutput | null {
  const text = domNode.textContent;
  const type = domNode.getAttribute('data-mention-type') ?? 'unknown';
  if (text) {
    return { node: $createMentionNode(type, text) };
  }
  return null;
}

export function $createMentionNode(
  mentionType: string,
  mentionName: string,
  data?: Record<string, unknown>,
): MentionNode {
  return $applyNodeReplacement(new MentionNode(mentionType, mentionName, data));
}

export function $isMentionNode(node: LexicalNode | null | undefined): node is MentionNode {
  return node instanceof MentionNode;
}
