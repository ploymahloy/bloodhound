import { twMerge } from 'tailwind-merge'

/**
 * Joins conditional classes and resolves Tailwind conflicts so the last class wins.
 */
export const cn = (...classes: (string | undefined | false | null)[]): string => {
  return twMerge(classes.filter(Boolean).join(' '))
}
