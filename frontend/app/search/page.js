'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import * as api from '../../lib/api';
import AnimeCard from '../../components/AnimeCard';
import { CardGridSkeleton } from '../../components/Skeleton';

function SearchResults() {
    const searchParams = useSearchParams();
    const q = searchParams.get('q') || '';
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!q) return;
        setLoading(true);
        setError(null);
        api.searchAnime(q, 1)
            .then((res) => setResults(res.data || []))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [q]);

    return (
        <div>
            <h1 className="text-lg sm:text-xl font-semibold mb-4">
                Results for <span className="text-brand-400">&ldquo;{q}&rdquo;</span>
            </h1>
            {error && <p className="text-rose-400">{error}</p>}
            {loading && <CardGridSkeleton />}
            {!loading && !error && results.length === 0 && <p className="text-zinc-400">No results found.</p>}
            {!loading && results.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
                    {results.map((item, i) => (
                        <AnimeCard
                            key={`${item.session}-${i}`}
                            session={item.session}
                            title={item.title}
                            image={item.poster}
                            subtitle={item.type ? `${item.type} · ${item.year || ''}` : ''}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={<CardGridSkeleton />}>
            <SearchResults />
        </Suspense>
    );
}
