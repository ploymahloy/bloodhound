import { cn } from '../lib/cn'

export interface BoxProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export const Box = ({ className, children, ...props }: BoxProps) => {
  return (
    <div className={cn('border border-line', className)} {...props}>
      {children}
    </div>
  )
}
