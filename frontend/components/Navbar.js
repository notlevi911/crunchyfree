'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

function SearchIcon(props) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
        </svg>
    );
}

function MenuIcon(props) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            {props.open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
    );
}

function Logo() {
    return (
        <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-500 text-black">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 translate-x-[1px]">
                    <path d="M6 4l14 8-14 8V4z" />
                </svg>
            </span>
            <span className="font-bold text-lg tracking-tight">
                Crunchy<span className="text-brand-500">Free</span>
            </span>
        </Link>
    );
}

export default function Navbar() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [mobileOpen, setMobileOpen] = useState(false);
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

    const onSearch = (e) => {
        e.preventDefault();
        if (query.trim()) {
            router.push(`/search?q=${encodeURIComponent(query.trim())}`);
            setMobileSearchOpen(false);
            setMobileOpen(false);
        }
    };

    return (
        <nav className="sticky top-0 z-50 bg-zinc-950/85 backdrop-blur-md border-b border-zinc-800/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
                <Logo />

                <form onSubmit={onSearch} className="hidden md:flex flex-1 max-w-md relative">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search anime..."
                        className="w-full pl-9 pr-3 py-2 rounded-full bg-zinc-900 border border-zinc-800 text-sm focus:outline-none focus:border-brand-500/70 focus:ring-1 focus:ring-brand-500/30 transition-colors"
                    />
                </form>

                <div className="flex-1 md:hidden" />

                <button
                    className="md:hidden p-2 -mr-1 text-zinc-300"
                    onClick={() => setMobileSearchOpen((v) => !v)}
                    aria-label="Search"
                >
                    <SearchIcon className="w-5 h-5" />
                </button>

                <div className="hidden md:flex items-center gap-4 text-sm">
                    {!loading && user && (
                        <>
                            <Link href="/history" className="text-zinc-300 hover:text-brand-400 transition-colors">History</Link>
                            <span className="flex items-center gap-2 text-zinc-400 pl-2 border-l border-zinc-800">
                                <span className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center text-xs font-semibold">
                                    {user.username?.[0]?.toUpperCase()}
                                </span>
                                {user.username}
                            </span>
                            <button onClick={() => logout()} className="text-zinc-400 hover:text-brand-400 transition-colors">Logout</button>
                        </>
                    )}
                    {!loading && !user && (
                        <>
                            <Link href="/login" className="text-zinc-300 hover:text-brand-400 transition-colors">Login</Link>
                            <Link href="/register" className="px-4 py-1.5 rounded-full bg-brand-500 text-black font-medium hover:bg-brand-400 transition-colors">
                                Sign up
                            </Link>
                        </>
                    )}
                </div>

                <button
                    className="md:hidden p-2 -ml-1 text-zinc-300"
                    onClick={() => setMobileOpen((v) => !v)}
                    aria-label="Menu"
                >
                    <MenuIcon open={mobileOpen} className="w-5 h-5" />
                </button>
            </div>

            {mobileSearchOpen && (
                <form onSubmit={onSearch} className="md:hidden px-4 pb-3 relative animate-fade-in">
                    <SearchIcon className="absolute left-7 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search anime..."
                        className="w-full pl-9 pr-3 py-2 rounded-full bg-zinc-900 border border-zinc-800 text-sm focus:outline-none focus:border-brand-500/70"
                    />
                </form>
            )}

            {mobileOpen && (
                <div className="md:hidden border-t border-zinc-800/80 px-4 py-3 space-y-3 text-sm animate-fade-in">
                    {!loading && user && (
                        <>
                            <div className="flex items-center gap-2 text-zinc-300 pb-2">
                                <span className="w-7 h-7 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center text-xs font-semibold">
                                    {user.username?.[0]?.toUpperCase()}
                                </span>
                                {user.username}
                            </div>
                            <Link href="/history" className="block text-zinc-300 hover:text-brand-400" onClick={() => setMobileOpen(false)}>History</Link>
                            <button onClick={() => { logout(); setMobileOpen(false); }} className="block text-zinc-300 hover:text-brand-400">Logout</button>
                        </>
                    )}
                    {!loading && !user && (
                        <>
                            <Link href="/login" className="block text-zinc-300 hover:text-brand-400" onClick={() => setMobileOpen(false)}>Login</Link>
                            <Link href="/register" className="block text-zinc-300 hover:text-brand-400" onClick={() => setMobileOpen(false)}>Sign up</Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
}
