'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as api from '../lib/api';
import AnimeCard from '../components/AnimeCard';
import ScrollRail from '../components/ScrollRail';
import { CardGridSkeleton } from '../components/Skeleton';
import { progressPercent } from '../lib/format';

function Hero({ item }) {
    if (!item) return null;
    return (
        <Link href={`/anime/${item.session}`} className="block relative rounded-2xl overflow-hidden h-56 sm:h-72 md:h-80 group">
            {item.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={api.proxyImage(item.image)}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-500"
                />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 max-w-xl">
                <span className="text-brand-400 text-xs font-semibold uppercase tracking-wider mb-2">Latest Release</span>
                <h1 className="text-2xl sm:text-4xl font-bold leading-tight line-clamp-2">{item.title}</h1>
                <p className="text-zinc-300 text-sm mt-2">Episode {item.episode}</p>
                <span className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full bg-brand-500 text-black text-sm font-semibold w-fit group-hover:bg-brand-400 transition-colors">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                        <path d="M6 4l14 8-14 8V4z" />
                    </svg>
                    View show
                </span>
            </div>
        </Link>
    );
}

export default function HomePage() {
    const { user } = useAuth();
    const [airing, setAiring] = useState([]);
    const [continueWatching, setContinueWatching] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getAiring(1)
            .then((res) => setAiring(res.data || []))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (!user) {
            setContinueWatching([]);
            return;
        }
        api.getContinueWatching().then((res) => setContinueWatching(res.data || [])).catch(() => {});
    }, [user]);

    return (
        <div className="space-y-10">
            {!loading && <Hero item={airing[0]} />}

            {continueWatching.length > 0 && (
                <section>
                    <h2 className="text-lg sm:text-xl font-semibold mb-3">Continue Watching</h2>
                    <ScrollRail>
                        {continueWatching.map((item) => {
                            const pct = progressPercent(item.progressSeconds, item.durationSeconds);
                            const thumb = item.episodeImage || item.animeImage;
                            return (
                                <Link
                                    key={item._id}
                                    href={`/watch/${item.animeSession}/${item.episodeSession}`}
                                    className="block group shrink-0 w-44 sm:w-52"
                                >
                                    <div className="aspect-video rounded-lg overflow-hidden bg-zinc-900 relative ring-1 ring-white/5 group-hover:ring-brand-500/50 transition-all">
                                        {thumb && (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={api.proxyImage(thumb)} alt={item.animeTitle} loading="lazy" className="w-full h-full object-cover" />
                                        )}
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                                            <span className="flex items-center justify-center w-9 h-9 rounded-full bg-brand-500 text-black shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 translate-x-[1px]"><path d="M6 4l14 8-14 8V4z" /></svg>
                                            </span>
                                        </div>
                                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/60">
                                            <div className="h-full bg-brand-500" style={{ width: `${pct}%` }} />
                                        </div>
                                    </div>
                                    <p className="mt-1.5 text-xs font-medium line-clamp-1 group-hover:text-brand-400 transition-colors">{item.animeTitle}</p>
                                    <p className="text-[11px] text-zinc-500">Ep {item.episodeNumber} · {pct}% watched</p>
                                </Link>
                            );
                        })}
                    </ScrollRail>
                </section>
            )}

            <section>
                <h2 className="text-lg sm:text-xl font-semibold mb-3">Airing Now</h2>
                {error && <p className="text-rose-400">Failed to load airing anime: {error}</p>}
                {loading ? (
                    <CardGridSkeleton />
                ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
                        {airing.map((item, i) => (
                            <AnimeCard
                                key={`${item.session}-${i}`}
                                session={item.session}
                                title={item.title}
                                image={item.image}
                                subtitle={`Episode ${item.episode}`}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
