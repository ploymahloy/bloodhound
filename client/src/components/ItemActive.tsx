import { cn } from '../lib/cn'

export interface ItemActiveProps
  extends React.HTMLAttributes<HTMLDivElement> {
  active?: boolean
  children: React.ReactNode
}

export const ItemActive = ({
  active = false,
  className,
  children,
  ...props
}: ItemActiveProps) => {
  return (
    <div
      className={cn(
        'relative pl-[calc(0.75rem+3px)] border-l-[3px] border-l-transparent',
        'transition-[border-color,background-color] duration-150 ease-[ease] hover:bg-hover',
        active && 'border-l-accent bg-hover',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
