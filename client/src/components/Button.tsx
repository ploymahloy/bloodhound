import { cn } from '../lib/cn'

export type ButtonVariant = 'primary' | 'outline' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  ref?: React.Ref<HTMLButtonElement>
}

const baseClass =
  'inline-flex items-center justify-center gap-2 px-4 py-2 text-[0.9375rem] font-medium ' +
  'rounded-md cursor-pointer transition-[background-color,color,border-color] duration-200 ease-[ease] ' +
  'disabled:opacity-60 disabled:cursor-not-allowed ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

const variantClass: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-on-accent hover:enabled:bg-accent-hover active:enabled:shadow-[0_0_8px_var(--color-accent)]',
  outline:
    'bg-transparent text-accent border-2 border-accent ' +
    'hover:enabled:bg-[rgba(0,229,255,0.1)] active:enabled:bg-[rgba(0,229,255,0.15)]',
  ghost: 'bg-transparent text-ink hover:enabled:bg-hover active:enabled:bg-hover',
}

const sizeClass: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-[0.875rem]',
  md: '',
  lg: 'px-6 py-3 text-[1rem]',
}

export const Button = ({
  className,
  variant = 'primary',
  size = 'md',
  type = 'button',
  children,
  ref,
  ...props
}: ButtonProps) => {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(baseClass, variantClass[variant], sizeClass[size], 'leading-normal', className)}
      {...props}
    >
      {children}
    </button>
  )
}
