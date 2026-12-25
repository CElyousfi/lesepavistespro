import type { ReactNode } from 'react';

interface ScrollAnimationProps {
    children: ReactNode;
    className?: string;
    delay?: number;
    direction?: 'up' | 'down' | 'left' | 'right' | 'none';
    duration?: number;
}

/**
 * Kept as a plain wrapper: sections used to fade in on scroll, which left
 * them invisible until JavaScript ran. Content is now visible immediately.
 */
export default function ScrollAnimation({ children, className = '' }: ScrollAnimationProps) {
    return <div className={className}>{children}</div>;
}
