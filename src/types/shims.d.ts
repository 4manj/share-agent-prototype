// Shims for transpiled @suzi/design-system source whose deps don't ship types.
// We don't actually render the CodeBlock composite in this prototype, but
// `transpilePackages` still type-checks the source.

declare module 'react-syntax-highlighter' {
  import type { ComponentType } from 'react';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export type SyntaxHighlighterProps = any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const Prism: ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const SyntaxHighlighter: ComponentType<any>;
  export default SyntaxHighlighter;
}

declare module 'react-syntax-highlighter/dist/esm/styles/prism' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const styles: Record<string, any>;
  export default styles;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const oneDark: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const oneLight: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const nord: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const dracula: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const vsDark: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const tomorrow: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const atomDark: any;
}
