import { Hexagon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
    return (
        <div className={cn("flex items-center gap-2 font-bold text-xl text-primary", className)}>
            <Hexagon className="w-8 h-8 fill-primary/20 stroke-primary" strokeWidth={2} />
            <span>Project<span className="text-foreground">Manager</span></span>
        </div>
    );
}
