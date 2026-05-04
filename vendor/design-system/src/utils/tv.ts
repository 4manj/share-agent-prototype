import { createTV } from 'tailwind-variants';

import { twMergeConfig } from '../lib/utils';

export type { ClassValue, VariantProps } from 'tailwind-variants';

export const tv = createTV({
  twMergeConfig,
});
