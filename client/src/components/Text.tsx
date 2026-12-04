import { cn } from '../lib/cn'

export interface TextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  disabled?: boolean
  children: React.ReactNode
}

export const Text = ({
  disabled = false,
  className,
  children,
  ...props
}: TextProps) => {
  return (
    <p
      className={cn(disabled && 'text-faint cursor-not-allowed', className)}
      {...props}
    >
      {children}
    </p>
  )
}
