import { cn } from '../lib/cn'

export type MessageVariant = 'success' | 'error'

export interface MessageProps {
  variant: MessageVariant
  className?: string
  children: React.ReactNode
}

const variantClass: Record<MessageVariant, string> = {
  success: 'text-success',
  error: 'text-error',
}

export const Message = ({
  variant,
  className,
  children,
}: MessageProps) => {
  return (
    <span className={cn(variantClass[variant], className)}>
      {children}
    </span>
  )
}
