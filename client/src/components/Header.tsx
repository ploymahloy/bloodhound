import { cn } from '../lib/cn'

export interface HeaderProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode
}

export const Header = ({ className, children, ...props }: HeaderProps) => {
  return (
    <header className={cn('bg-surface', className)} {...props}>
      {children}
    </header>
  )
}
