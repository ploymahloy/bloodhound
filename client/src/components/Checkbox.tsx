import { cn } from '../lib/cn'
import { checkControlClass, labelClass } from './controlStyles'

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode
  ref?: React.Ref<HTMLInputElement>
}

export const Checkbox = ({
  className,
  label,
  id,
  ref,
  ...props
}: CheckboxProps) => {
  const inputId = id ?? `checkbox-${Math.random().toString(36).slice(2)}`
  return (
    <label className={labelClass} htmlFor={inputId}>
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        className={cn(checkControlClass, className)}
        {...props}
      />
      {label != null && <span>{label}</span>}
    </label>
  )
}
