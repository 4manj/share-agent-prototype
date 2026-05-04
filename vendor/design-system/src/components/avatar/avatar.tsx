// AlignUI Avatar v0.0.0

import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';

import { cn } from '../../utils/cn';
import { recursiveCloneChildren } from '../../utils/recursive-clone-children';
import { tv, type VariantProps } from '../../utils/tv';
import { IconEmptyCompany, IconEmptyUser } from './avatar-empty-icons';

export const AVATAR_ROOT_NAME = 'AvatarRoot';
const AVATAR_IMAGE_NAME = 'AvatarImage';
const AVATAR_INDICATOR_NAME = 'AvatarIndicator';
const AVATAR_STATUS_NAME = 'AvatarStatus';
const AVATAR_BRAND_LOGO_NAME = 'AvatarBrandLogo';
const AVATAR_NOTIFICATION_NAME = 'AvatarNotification';

export const avatarVariants = tv({
  compoundVariants: [
    {
      class: {
        indicator: '-right-2',
      },
      size: ['80', '72'],
    },
    {
      class: {
        indicator: '-right-2 scale-[.875]',
      },
      size: '64',
    },
    {
      class: {
        indicator: '-right-1.5 scale-75',
      },
      size: '56',
    },
    {
      class: {
        indicator: '-right-1.5 scale-[.625]',
      },
      size: '48',
    },
    {
      class: {
        indicator: '-right-1.5 scale-[.5625]',
      },
      size: '40',
    },
    {
      class: {
        indicator: '-right-1.5 scale-50',
      },
      size: '32',
    },
    {
      class: {
        indicator: '-right-1 scale-[.375]',
      },
      size: '24',
    },
    {
      class: {
        indicator: '-right-1 scale-[.3125]',
      },
      size: '20',
    },
  ],
  defaultVariants: {
    color: 'gray',
    size: '80',
  },
  slots: {
    image: 'size-full rounded-full object-cover',
    indicator: 'absolute flex size-8 items-center justify-center drop-shadow-[0_2px_4px_#1b1c1d0a]',
    root: ['relative flex shrink-0 items-center justify-center rounded-full', 'select-none text-center uppercase'],
  },
  variants: {
    color: {
      blue: {
        root: 'bg-blue-200 text-blue-950',
      },
      gray: {
        root: 'bg-bg-soft-200 text-static-black',
      },
      purple: {
        root: 'bg-purple-200 text-purple-950',
      },
      red: {
        root: 'bg-red-200 text-red-950',
      },
      sky: {
        root: 'bg-sky-200 text-sky-950',
      },
      yellow: {
        root: 'bg-yellow-200 text-yellow-950',
      },
    },
    size: {
      '20': {
        root: 'size-5 text-label-xs',
      },
      '24': {
        root: 'size-6 text-label-xs',
      },
      '32': {
        root: 'size-8 text-label-sm',
      },
      '40': {
        root: 'size-10 text-label-md',
      },
      '48': {
        root: 'size-12 text-label-lg',
      },
      '56': {
        root: 'size-14 text-label-lg',
      },
      '64': {
        root: 'size-16 text-title-h5',
      },
      '72': {
        root: 'size-[72px] text-title-h5',
      },
      '80': {
        root: 'size-20 text-title-h5',
      },
    },
  },
});

type AvatarSharedProps = VariantProps<typeof avatarVariants>;

export type AvatarRootProps = VariantProps<typeof avatarVariants> &
  React.HTMLAttributes<HTMLDivElement> & {
    asChild?: boolean;
    placeholderType?: 'user' | 'company';
  };

const AvatarRoot = React.forwardRef<HTMLDivElement, AvatarRootProps>(
  ({ asChild, children, size, color, className, placeholderType = 'user', ...rest }, forwardedRef) => {
    const uniqueId = React.useId();
    const Component = asChild ? Slot : 'div';
    const { root } = avatarVariants({ color, size });

    const sharedProps: AvatarSharedProps = {
      color,
      size,
    };

    // use placeholder icon if no children provided
    if (!children) {
      return (
        <div className={root({ class: className })} {...rest}>
          <AvatarImage asChild>{placeholderType === 'company' ? <IconEmptyCompany /> : <IconEmptyUser />}</AvatarImage>
        </div>
      );
    }

    const extendedChildren = recursiveCloneChildren(
      children as React.ReactElement[],
      sharedProps,
      [AVATAR_IMAGE_NAME, AVATAR_INDICATOR_NAME],
      uniqueId,
      asChild,
    );

    return (
      <Component ref={forwardedRef} className={root({ class: className })} {...rest}>
        {extendedChildren}
      </Component>
    );
  },
);
AvatarRoot.displayName = AVATAR_ROOT_NAME;

type AvatarImageProps = AvatarSharedProps &
  Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'color'> & {
    asChild?: boolean;
  };

const AvatarImage = React.forwardRef<HTMLImageElement, AvatarImageProps>(
  ({ asChild, className, size, color, ...rest }, forwardedRef) => {
    const Component = asChild ? Slot : 'img';
    const { image } = avatarVariants({ color, size });

    return <Component ref={forwardedRef} className={image({ class: className })} {...rest} />;
  },
);
AvatarImage.displayName = AVATAR_IMAGE_NAME;

function AvatarIndicator({
  size,
  color,
  className,
  position = 'bottom',
  ...rest
}: AvatarSharedProps &
  React.HTMLAttributes<HTMLDivElement> & {
    position?: 'top' | 'bottom';
  }) {
  const { indicator } = avatarVariants({ color, size });

  return (
    <div
      className={cn(indicator({ class: className }), {
        'bottom-0 origin-bottom-right': position === 'bottom',
        'top-0 origin-top-right': position === 'top',
      })}
      {...rest}
    />
  );
}
AvatarIndicator.displayName = AVATAR_INDICATOR_NAME;

export const avatarStatusVariants = tv({
  base: 'box-content size-3 rounded-full border-4 border-bg-white-0',
  defaultVariants: {
    status: 'online',
  },
  variants: {
    status: {
      away: 'bg-away-base',
      busy: 'bg-error-base',
      offline: 'bg-faded-base',
      online: 'bg-success-base',
    },
  },
});

function AvatarStatus({
  status,
  className,
  ...rest
}: VariantProps<typeof avatarStatusVariants> & React.HTMLAttributes<HTMLDivElement>) {
  return <div className={avatarStatusVariants({ class: className, status })} {...rest} />;
}
AvatarStatus.displayName = AVATAR_STATUS_NAME;

type AvatarBrandLogoProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  asChild?: boolean;
};

const AvatarBrandLogo = React.forwardRef<HTMLImageElement, AvatarBrandLogoProps>(
  ({ asChild, className, ...rest }, forwardedRef) => {
    const Component = asChild ? Slot : 'img';

    return (
      <Component
        ref={forwardedRef}
        className={cn('box-content size-6 rounded-full border-2 border-bg-white-0', className)}
        {...rest}
      />
    );
  },
);
AvatarBrandLogo.displayName = AVATAR_BRAND_LOGO_NAME;

function AvatarNotification({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('box-content size-3 rounded-full border-2 border-bg-white-0 bg-error-base', className)}
      {...rest}
    />
  );
}
AvatarNotification.displayName = AVATAR_NOTIFICATION_NAME;

export {
  AvatarBrandLogo as BrandLogo,
  AvatarImage as Image,
  AvatarIndicator as Indicator,
  AvatarNotification as Notification,
  AvatarRoot as Root,
  AvatarStatus as Status,
};
