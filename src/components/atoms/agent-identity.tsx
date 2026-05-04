import { cn } from '@suzi/design-system';

type AgentAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

const SIZE_CLASS: Record<AgentAvatarSize, string> = {
  xs: 'size-4',
  sm: 'size-5',
  md: 'size-6',
  lg: 'size-8',
  xl: 'size-12',
  '2xl': 'size-16',
};

const TEXT_CLASS: Record<AgentAvatarSize, string> = {
  xs: 'text-[10px]',
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-2xl',
  '2xl': 'text-[28px]',
};

export function AgentIdentity({
  name,
  tagline,
  size = 'md',
  avatarSize = 'xl',
  serif = false,
  className,
}: {
  name: string;
  tagline?: string;
  size?: 'sm' | 'md' | 'lg';
  avatarSize?: AgentAvatarSize;
  /** Use the same serif treatment as the share-page hero for the title */
  serif?: boolean;
  className?: string;
}) {
  // Title sizing — sans uses font-medium; serif drops weight to font-normal
  // and the (heavier-feeling) instrument-serif face does the lifting.
  const titleSize =
    size === 'lg'
      ? 'text-2xl md:text-3xl'
      : size === 'sm'
        ? 'text-base'
        : 'text-lg md:text-xl';

  const titleClass = serif
    ? cn(
        'font-[var(--font-instrument-serif)] font-normal leading-tight tracking-tight',
        titleSize,
      )
    : cn('font-medium tracking-tight', titleSize);

  return (
    <div className={cn('flex min-w-0 items-start gap-3', className)}>
      <span
        className={cn(
          'inline-flex shrink-0 items-center justify-center rounded-md border border-primary-base/30 bg-primary-base/15',
          SIZE_CLASS[avatarSize],
        )}
      >
        <span
          className={cn(
            'font-[var(--font-instrument-serif)] font-normal leading-none text-text-strong-950',
            TEXT_CLASS[avatarSize],
          )}
        >
          {name.charAt(0)}
        </span>
      </span>
      <div className="min-w-0 flex-1">
        <div className={cn(titleClass, 'truncate text-text-strong-950')}>{name}</div>
        {tagline ? <p className="mt-1 text-sm leading-relaxed text-text-sub-600">{tagline}</p> : null}
      </div>
    </div>
  );
}
