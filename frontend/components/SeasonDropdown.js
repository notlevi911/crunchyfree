'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { proxyImage } from '../lib/api';

function parseSeasonYear(season) {
    const match = (season || '').match(/\d{4}/);
    return match ? Number(match[0]) : null;
}

function ChevronDown(props) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M6 9l6 6 6-6" />
        </svg>
    );
}

// AnimePahe models each season as a separate anime entry rather than nesting
// seasons under one show, so "season switching" means following the
// Prequel/Sequel relation links to a sibling anime session.
export default function SeasonDropdown({ relations, currentTitle, currentSeason, currentImage }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        function onClickOutside(e) {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        }
        function onEscape(e) {
            if (e.key === 'Escape') setOpen(false);
        }
        document.addEventListener('mousedown', onClickOutside);
        document.addEventListener('keydown', onEscape);
        return () => {
            document.removeEventListener('mousedown', onClickOutside);
            document.removeEventListener('keydown', onEscape);
        };
    }, []);

    const others = [...(relations?.Prequel || []), ...(relations?.Sequel || [])].filter((s) => s.session);
    if (others.length === 0) return null;

    const all = [
        ...others.map((s) => ({ ...s, year: parseSeasonYear(s.season) })),
        { title: currentTitle, image: currentImage, season: currentSeason, year: parseSeasonYear(currentSeason), current: true },
    ].sort((a, b) => (a.year || 0) - (b.year || 0));

    return (
        <div className="relative inline-block" ref={ref}>
            <button
                onClick={() => setOpen((v) => !v)}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 hover:border-brand-500/60 text-sm font-medium transition-colors"
            >
                {currentImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={proxyImage(currentImage)} alt="" className="w-6 h-6 rounded-full object-cover" />
                )}
                <span className="text-zinc-200">{currentTitle}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-zinc-500 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div className="absolute z-20 mt-2 w-72 rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden animate-fade-in">
                    <p className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">Seasons</p>
                    <div className="py-1 max-h-72 overflow-y-auto">
                        {all.map((s) =>
                            s.current ? (
                                <div key="current" className="flex items-center gap-3 px-3 py-2 bg-brand-500/10">
                                    {s.image && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={proxyImage(s.image)} alt="" className="w-9 h-9 rounded-lg object-cover" />
                                    )}
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-brand-400 truncate">{s.title}</p>
                                        {s.season && <p className="text-xs text-zinc-500">{s.season} · Currently viewing</p>}
                                    </div>
                                </div>
                            ) : (
                                <Link
                                    key={s.session}
                                    href={`/anime/${s.session}`}
                                    onClick={() => setOpen(false)}
                                    className="flex items-center gap-3 px-3 py-2 hover:bg-zinc-800 transition-colors"
                                >
                                    {s.image && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={proxyImage(s.image)} alt="" className="w-9 h-9 rounded-lg object-cover" />
                                    )}
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium truncate">{s.title}</p>
                                        {s.season && <p className="text-xs text-zinc-500">{s.season}</p>}
                                    </div>
                                </Link>
                            )
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
