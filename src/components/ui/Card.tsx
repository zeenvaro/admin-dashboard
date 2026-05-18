import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, hover = true, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-card bg-white p-6 shadow-sm border border-black/5',
        hover && 'hover:shadow-md transition-shadow duration-300',
        className
      )}
      {...props}
    />
  )
);

Card.displayName = 'Card';

export { Card };
