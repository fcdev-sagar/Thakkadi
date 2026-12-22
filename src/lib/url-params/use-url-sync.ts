'use client';

import { useMemo } from 'react';
import type { ZodSchema } from 'zod';
import { readInputs, writeInputs } from './private-link';

/**
 * Read the calculator's saved inputs and parse them with a Zod schema. Invalid params are silently dropped.
 * `saveInputs` remembers new inputs for reload, Back and sharing without putting them in the address.
 */
export function useUrlSync<T>(schema: ZodSchema<T>) {
  const parsed = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const result = schema.safeParse(Object.fromEntries(readInputs()));
    return result.success ? result.data : null;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { parsed, saveInputs: writeInputs };
}
