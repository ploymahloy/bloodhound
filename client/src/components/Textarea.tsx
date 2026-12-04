import { cn } from '../lib/cn'
import { controlBase, controlError, controlSuccess } from './controlStyles'

export type TextareaState = 'default' | 'success' | 'error'

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  state?: TextareaState
  ref?: React.Ref<HTMLTextAreaElement>
}

const stateClass: Record<TextareaState, string> = {
  default: '',
  success: controlSuccess,
  error: controlError,
}

export const Textarea = ({
  className,
  state = 'default',
  ref,
  ...props
}: TextareaProps) => {
  return (
    <textarea
      ref={ref}
      className={cn(controlBase, 'min-h-[100px] resize-y', stateClass[state], className)}
      {...props}
    />
  )
}
