'use client';

import { RiAlertFill, RiCheckboxCircleFill, RiErrorWarningFill, RiInformationFill } from '@remixicon/react';
import { Toaster as SonnerToaster } from 'sonner';

type ToasterProps = React.ComponentProps<typeof SonnerToaster>;

const ICON_CLASS = 'size-5 shrink-0';

function Toaster({ ...props }: ToasterProps) {
  return (
    <SonnerToaster
      className="toaster group"
      icons={{
        error: <RiErrorWarningFill className={`${ICON_CLASS} text-state-error-base`} />,
        info: <RiInformationFill className={`${ICON_CLASS} text-state-information-base`} />,
        success: <RiCheckboxCircleFill className={`${ICON_CLASS} text-state-success-base`} />,
        warning: <RiAlertFill className={`${ICON_CLASS} text-state-warning-base`} />,
      }}
      closeButton
      toastOptions={{
        classNames: {
          actionButton: '!bg-primary-base !text-static-white',
          cancelButton: '!bg-bg-soft-200 !text-text-sub-600',
          closeButton: '!text-text-sub-600 hover:!text-text-strong-950 !bg-bg-weak-50 !border-stroke-soft-200',
          description: '!text-text-sub-600 text-sm',
          icon: 'mr-0',
          title: '!text-text-strong-950 text-sm font-medium',
          toast:
            'group toast w-[360px] !bg-bg-weak-50 !text-text-strong-950 !border !border-stroke-soft-200 shadow-lg rounded-lg !p-4 gap-3',
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
