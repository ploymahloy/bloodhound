/** Shared Tailwind classes for text-like form controls (input, textarea, select). */
export const controlBase =
  'w-full px-3 py-2 text-[0.9375rem] text-ink bg-surface border border-line rounded-md ' +
  'transition-[border-color,box-shadow] duration-150 ease-[ease] placeholder:text-faint ' +
  'focus:outline-none focus:border-accent focus:shadow-[0_0_5px_rgba(0,229,255,0.5)] ' +
  'disabled:opacity-70 disabled:cursor-not-allowed disabled:text-faint'

export const controlSuccess =
  'border-success focus:border-success focus:shadow-[0_0_5px_rgba(0,255,173,0.5)]'

export const controlError =
  'border-error focus:border-error focus:shadow-[0_0_5px_rgba(255,82,82,0.5)]'

/** Shared classes for checkbox and radio inputs. */
export const checkControlClass =
  'size-5 m-0 mr-2 accent-accent cursor-pointer align-middle ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** Wrapping label for checkbox and radio inputs. */
export const labelClass =
  'inline-flex items-center text-[0.9375rem] text-ink cursor-pointer ' +
  'has-[:disabled]:text-faint has-[:disabled]:cursor-not-allowed'
