import { cn } from '@/lib/utils'; // We need a utils file or just inline it. I used inline in GlassCard. 
// I should create src/lib/utils.ts for 'cn' if I want to be consistent, but for now I'll inline 'cn' logic or just use template literals if simpler.
// Actually standard shadcn uses lib/utils. I should create it.

interface StateIndicatorProps {
    state: 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED' | 'BLACK';
    className?: string;
}

const stateColors = {
    GREEN: 'bg-green-500',
    YELLOW: 'bg-yellow-500',
    ORANGE: 'bg-orange-500',
    RED: 'bg-red-500',
    BLACK: 'bg-gray-400' // Dimmer for black state
};

export function StateIndicator({ state, className }: StateIndicatorProps) {
    return (
        <div className={cn(className)}>
            <div className={cn(`h-3 w-3 rounded-full shadow-[0_0_8px_currentColor]`, stateColors[state])} />
        </div>
    );
}
