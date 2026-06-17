'use client';

import { useRef } from 'react';

function ChevronLeft(props) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M15 18l-6-6 6-6" />
        </svg>
    );
}
function ChevronRight(props) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M9 18l6-6-6-6" />
        </svg>
    );
}

// Desktop-only hover arrows over a horizontally scrolling rail - on touch
// devices the native swipe gesture already handles this, so the buttons stay
// hidden below the sm breakpoint.
export default function ScrollRail({ children }) {
    const ref = useRef(null);

    const scrollBy = (dir) => {
        ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: 'smooth' });
    };

    return (
        <div className="relative group/rail">
            <div ref={ref} className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 scroll-smooth">
                {children}
            </div>

            <button
                onClick={() => scrollBy(-1)}
                aria-label="Scroll left"
                className="hidden sm:flex absolute left-0 top-0 bottom-1 w-12 items-center justify-center bg-gradient-to-r from-zinc-950 to-transparent opacity-0 group-hover/rail:opacity-100 transition-opacity"
            >
                <span className="w-8 h-8 rounded-full bg-zinc-900/90 ring-1 ring-white/10 flex items-center justify-center hover:bg-brand-500 hover:text-black transition-colors">
                    <ChevronLeft className="w-4 h-4" />
                </span>
            </button>
            <button
                onClick={() => scrollBy(1)}
                aria-label="Scroll right"
                className="hidden sm:flex absolute right-0 top-0 bottom-1 w-12 items-center justify-center bg-gradient-to-l from-zinc-950 to-transparent opacity-0 group-hover/rail:opacity-100 transition-opacity"
            >
                <span className="w-8 h-8 rounded-full bg-zinc-900/90 ring-1 ring-white/10 flex items-center justify-center hover:bg-brand-500 hover:text-black transition-colors">
                    <ChevronRight className="w-4 h-4" />
                </span>
            </button>
        </div>
    );
}
