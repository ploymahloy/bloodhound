import { cn } from '../lib/cn'

export interface FieldProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  label?: React.ReactNode
  hint?: React.ReactNode
  error?: boolean
  htmlFor?: string
  srOnlyLabel?: boolean
  children: React.ReactNode
}

export const Field = ({
  label,
  hint,
  error = false,
  htmlFor,
  srOnlyLabel = false,
  className,
  children,
  ...props
}: FieldProps) => {
  return (
    <div className={cn('mb-4', className)} {...props}>
      {label != null && (
        <label
          className={srOnlyLabel ? 'sr-only' : 'block mb-1 text-[0.875rem] font-medium text-ink'}
          htmlFor={htmlFor}
        >
          {label}
        </label>
      )}
      {children}
      {hint != null && (
        <span
          className={cn('mt-1 text-[0.8125rem]', error ? 'text-error' : 'text-faint')}
        >
          {hint}
        </span>
      )}
    </div>
  )
}
