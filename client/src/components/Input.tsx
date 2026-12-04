import { cn } from '../lib/cn'
import { controlBase, controlError, controlSuccess } from './controlStyles'

export type InputState = 'default' | 'success' | 'error'

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  state?: InputState
  ref?: React.Ref<HTMLInputElement>
}

const stateClass: Record<InputState, string> = {
  default: '',
  success: controlSuccess,
  error: controlError,
}

export const Input = ({
  className,
  state = 'default',
  ref,
  ...props
}: InputProps) => {
  return (
    <input
      ref={ref}
      className={cn(controlBase, stateClass[state], className)}
      {...props}
    />
  )
}
