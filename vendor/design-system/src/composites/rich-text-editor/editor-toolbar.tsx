import * as React from 'react';

import { cn } from '../../lib/utils';

interface EditorToolbarProps {
  children: React.ReactNode;
  className?: string;
}

function EditorToolbar({ children, className }: EditorToolbarProps) {
  return (
    <div data-slot="ds-editor-toolbar" className={cn('flex items-center gap-2 px-3 pb-3', className)}>
      {children}
    </div>
  );
}

export { EditorToolbar, type EditorToolbarProps };
