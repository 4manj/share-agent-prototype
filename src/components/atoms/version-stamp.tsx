import { cn } from '@suzi/design-system';

// Quieter rendering than the original mono+caps version stamp — only the
// version number stays mono so it reads as a token. The "ago" string is
// already in the data, so we don't prefix with "updated".
export function VersionStamp({
  version,
  updatedAt,
  className,
}: {
  version: number;
  updatedAt: string;
  className?: string;
}) {
  return (
    <div className={cn('inline-flex items-baseline gap-1.5 text-xs text-text-soft-400', className)}>
      <span className="font-mono tabular-nums text-text-sub-600">v{version}</span>
      <span aria-hidden="true">·</span>
      <span>{updatedAt}</span>
    </div>
  );
}
