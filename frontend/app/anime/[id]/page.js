'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import * as api from '../../../lib/api';
import EpisodeRow from '../../../components/EpisodeRow';
import SeasonDropdown from '../../../components/SeasonDropdown';
import EpisodeRangeSelector from '../../../components/EpisodeRangeSelector';
import { EpisodeRowSkeleton } from '../../../components/Skeleton';

export default function AnimeDetailPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const [info, setInfo] = useState(null);
    const [episodes, setEpisodes] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [progressMap, setProgressMap] = useState({});
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [episodesLoading, setEpisodesLoading] = useState(false);
    const [sort, setSort] = useState('episode_asc');
    const [page, setPage] = useState(1);
    const [synopsisExpanded, setSynopsisExpanded] = useState(false);

    useEffect(() => {
        setLoading(true);
        setError(null);
        setSort('episode_asc');
        setPage(1);
        api.getAnimeInfo(id)
            .then(setInfo)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        setEpisodesLoading(true);
        api.getAnimeReleases(id, sort, page)
            .then((res) => {
                setEpisodes(res.data || []);
                setPagination(res.paginationInfo || null);
            })
            .catch((err) => setError(err.message))
            .finally(() => setEpisodesLoading(false));
    }, [id, sort, page]);

    useEffect(() => {
        if (!user) {
            setProgressMap({});
            return;
        }
        api.getAnimeProgress(id)
            .then((res) => {
                const map = {};
                (res.data || []).forEach((p) => { map[p.episodeSession] = p; });
                setProgressMap(map);
            })
            .catch(() => {});
    }, [id, user]);

    const genreText = useMemo(() => (info?.genre || []).join(' · '), [info]);

    if (loading) {
        return (
            <div className="animate-pulse">
                <div className="h-48 sm:h-64 rounded-2xl bg-zinc-900" />
                <div className="mt-6 h-6 w-2/3 rounded bg-zinc-900" />
                <div className="mt-3 h-4 w-1/3 rounded bg-zinc-900" />
            </div>
        );
    }
    if (error) return <p className="text-rose-400">{error}</p>;
    if (!info) return null;

    return (
        <div className="space-y-8">
            <div className="relative rounded-2xl overflow-hidden">
                {info.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={api.proxyImage(info.image)} alt="" className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-30" />
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/40 via-zinc-950/80 to-zinc-950" />

                <div className="relative z-10 flex gap-5 sm:gap-6 flex-col sm:flex-row p-5 sm:p-7">
                    {info.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={api.proxyImage(info.image)} alt={info.title} className="w-36 sm:w-48 rounded-xl shrink-0 mx-auto sm:mx-0 shadow-xl ring-1 ring-white/10" />
                    )}
                    <div className="min-w-0">
                        <h1 className="text-xl sm:text-3xl font-bold leading-tight">{info.title}</h1>
                        <div className="flex flex-wrap items-center gap-2 mt-3 text-xs sm:text-sm">
                            {info.type && <span className="px-2.5 py-1 rounded-full bg-zinc-800/80 text-zinc-300">{info.type}</span>}
                            {info.episodes && <span className="px-2.5 py-1 rounded-full bg-zinc-800/80 text-zinc-300">{info.episodes} episodes</span>}
                            {info.status && <span className="px-2.5 py-1 rounded-full bg-zinc-800/80 text-zinc-300">{info.status}</span>}
                            {info.season && <span className="px-2.5 py-1 rounded-full bg-zinc-800/80 text-zinc-300">{info.season}</span>}
                        </div>
                        {genreText && <p className="text-sm text-brand-400 mt-3">{genreText}</p>}
                        {info.synopsis && (
                            <div className="mt-4 max-w-2xl">
                                <p className={`text-sm leading-relaxed text-zinc-300 ${synopsisExpanded ? '' : 'line-clamp-3'}`}>{info.synopsis}</p>
                                <button
                                    onClick={() => setSynopsisExpanded((v) => !v)}
                                    className="text-xs text-zinc-500 hover:text-brand-400 mt-1.5 font-medium"
                                >
                                    {synopsisExpanded ? 'Show less' : 'Read more'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <SeasonDropdown
                relations={info.relations}
                currentTitle={info.title}
                currentSeason={info.season}
                currentImage={info.image}
            />

            <section>
                <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-semibold">Episodes</h2>
                    <button
                        onClick={() => setSort((s) => (s === 'episode_asc' ? 'episode_desc' : 'episode_asc'))}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-sm text-zinc-300 hover:border-brand-500/60 hover:text-brand-400 transition-colors"
                    >
                        {sort === 'episode_asc' ? 'Oldest first' : 'Newest first'}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5">
                            <path d="M3 7h18M6 12h12M9 17h6" />
                        </svg>
                    </button>
                </div>

                {pagination && (
                    <div className="mb-4">
                        <EpisodeRangeSelector
                            currentPage={pagination.currentPage}
                            lastPage={pagination.lastPage}
                            perPage={pagination.perPage}
                            onChange={setPage}
                        />
                    </div>
                )}

                {episodesLoading ? (
                    <EpisodeRowSkeleton />
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-1">
                        {episodes.map((ep) => (
                            <EpisodeRow
                                key={ep.session}
                                href={`/watch/${id}/${ep.session}`}
                                episode={ep}
                                progress={progressMap[ep.session]}
                            />
                        ))}
                    </div>
                )}
                {!episodesLoading && episodes.length === 0 && <p className="text-zinc-400">No episodes found.</p>}
            </section>
        </div>
    );
}
