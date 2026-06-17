'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../lib/api';

export default function HistoryPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            router.push('/login');
            return;
        }
        api.getHistory()
            .then((res) => setHistory(res.data || []))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [user, authLoading, router]);

    if (authLoading || loading) {
        return (
            <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex gap-4 p-3 rounded-xl bg-zinc-900 animate-pulse">
                        <div className="w-14 h-20 rounded-lg bg-zinc-800" />
                        <div className="flex-1 space-y-2 py-2">
                            <div className="h-3.5 w-1/2 rounded bg-zinc-800" />
                            <div className="h-3 w-1/3 rounded bg-zinc-800" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }
    if (error) return <p className="text-rose-400">{error}</p>;

    return (
        <div>
            <h1 className="text-lg sm:text-xl font-semibold mb-4">Watch History</h1>
            {history.length === 0 && <p className="text-zinc-400">You haven&apos;t watched anything yet.</p>}
            <div className="space-y-2">
                {history.map((item) => (
                    <Link
                        key={item.animeSession}
                        href={`/anime/${item.animeSession}`}
                        className="flex gap-4 items-center p-3 rounded-xl bg-zinc-900/60 hover:bg-zinc-900 ring-1 ring-white/5 hover:ring-brand-500/40 transition-all"
                    >
                        {item.animeImage && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={api.proxyImage(item.animeImage)} alt={item.animeTitle} className="w-14 h-20 object-cover rounded-lg" />
                        )}
                        <div className="min-w-0">
                            <p className="font-medium truncate">{item.animeTitle}</p>
                            <p className="text-sm text-zinc-500 mt-0.5">
                                {item.episodesWatched} episode{item.episodesWatched !== 1 ? 's' : ''} completed
                            </p>
                            <p className="text-xs text-zinc-600 mt-0.5">
                                Last watched {new Date(item.lastWatchedAt).toLocaleDateString()}
                            </p>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
