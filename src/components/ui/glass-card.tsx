import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    state?: 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED' | 'BLACK';
    interactive?: boolean;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
    ({ className, state = 'GREEN', interactive = true, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    'glass-panel transition-all duration-300',
                    `state-${state}`,
                    interactive ? 'interactive' : 'pointer-events-none',
                    className
                )}
                {...props}
            />
        );
    }
);
GlassCard.displayName = "GlassCard";
