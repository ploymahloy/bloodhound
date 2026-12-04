import { cn } from '../lib/cn'

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Divider = ({ className, ...props }: DividerProps) => {
  return <div className={cn('border-t border-line my-4', className)} role="separator" {...props} />
}
