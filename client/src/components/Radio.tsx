import { cn } from '../lib/cn'
import { checkControlClass, labelClass } from './controlStyles'

export interface RadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode
  ref?: React.Ref<HTMLInputElement>
}

export const Radio = ({
  className,
  label,
  id,
  ref,
  ...props
}: RadioProps) => {
  const inputId =
    id ?? `radio-${Math.random().toString(36).slice(2)}`
  return (
    <label className={labelClass} htmlFor={inputId}>
      <input
        ref={ref}
        id={inputId}
        type="radio"
        className={cn(checkControlClass, 'rounded-full', className)}
        {...props}
      />
      {label != null && <span>{label}</span>}
    </label>
  )
}
