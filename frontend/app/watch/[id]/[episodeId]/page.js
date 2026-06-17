'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../../context/AuthContext';
import * as api from '../../../../lib/api';
import VideoPlayer from '../../../../components/VideoPlayer';
import EpisodeRow from '../../../../components/EpisodeRow';

function ChevronLeft(props) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M15 18l-6-6 6-6" />
        </svg>
    );
}
function ChevronRight(props) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M9 18l6-6-6-6" />
        </svg>
    );
}

export default function WatchPage() {
    const { id, episodeId } = useParams();
    const { user, loading: authLoading } = useAuth();

    const [playInfo, setPlayInfo] = useState(null);
    const [animeTitle, setAnimeTitle] = useState(null);
    const [animeImage, setAnimeImage] = useState(null);
    const [episodes, setEpisodes] = useState([]);
    const [progressMap, setProgressMap] = useState({});
    const [resumeSeconds, setResumeSeconds] = useState(0);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedResolution, setSelectedResolution] = useState(null);
    // Sources that failed with a fatal codec error, tracked via a `skip` query
    // param (indices into the sorted source list) rather than React state - a
    // second hls.js instance created later in the SAME page/JS realm fails even
    // on a source that plays fine standalone (looks like leftover MediaSource/
    // Worker state from the first instance), so falling back requires an actual
    // full page reload, not just swapping the <video> element in place.
    const [skipIndices] = useState(() => {
        if (typeof window === 'undefined') return [];
        return (new URLSearchParams(window.location.search).get('skip') || '')
            .split(',')
            .map(Number)
            .filter((n) => !Number.isNaN(n));
    });

    useEffect(() => {
        if (authLoading) return;
        let cancelled = false;
        setLoading(true);
        setError(null);

        (async () => {
            try {
                const play = await api.getStreamingLinks(id, episodeId, false);
                if (cancelled) return;
                setPlayInfo(play);
                setAnimeTitle(play?.anime_title || null);

                // Fetch the episode-list page that actually contains this episode,
                // so the sidebar/prev-next reflect the right chunk on long shows.
                // Some seasons number episodes absolutely across the whole show
                // (e.g. a season's releases start at episode 37, not 1), so the
                // target page is derived from the offset within page 1 rather
                // than assuming episode N lives on page ceil(N / perPage).
                let releasesRes = await api.getAnimeReleases(id, 'episode_asc', 1);
                let data = releasesRes.data || [];
                const { perPage, lastPage } = releasesRes.paginationInfo || {};
                const epNum = Number(play?.episode);
                const firstEpNum = Number(data[0]?.episode);

                if (
                    !data.some((e) => e.session === episodeId) &&
                    perPage && lastPage > 1 && !Number.isNaN(epNum) && !Number.isNaN(firstEpNum)
                ) {
                    const targetPage = Math.min(lastPage, Math.max(1, Math.floor((epNum - firstEpNum) / perPage) + 1));
                    releasesRes = await api.getAnimeReleases(id, 'episode_asc', targetPage);
                    data = releasesRes.data || [];
                }
                if (cancelled) return;
                setEpisodes(data);

                const [info, progress] = await Promise.all([
                    api.getAnimeInfo(id).catch(() => null),
                    user ? api.getAnimeProgress(id).catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
                ]);
                if (cancelled) return;
                setAnimeImage(info?.image || null);

                const map = {};
                (progress.data || []).forEach((p) => { map[p.episodeSession] = p; });
                setProgressMap(map);
                const entry = map[episodeId];
                setResumeSeconds(entry && !entry.completed ? entry.progressSeconds : 0);
            } catch (err) {
                if (!cancelled) setError(err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => { cancelled = true; };
    }, [id, episodeId, user, authLoading]);

    const sortedSources = useMemo(() => {
        const sources = playInfo?.sources || [];
        return [...sources].sort((a, b) => (Number(b.resolution) || 0) - (Number(a.resolution) || 0));
    }, [playInfo]);

    // Multiple fansub releases can share the same resolution - dedupe for the picker.
    const uniqueResolutions = useMemo(
        () => [...new Set(sortedSources.map((s) => s.resolution))],
        [sortedSources]
    );

    // Some fansub releases use audio/video codecs the browser can't decode
    // (e.g. AAC Main Profile instead of AAC-LC) - no amount of retrying fixes
    // that, so skip indices that previously failed (see skipIndices above).
    const availableSources = useMemo(
        () => sortedSources.filter((_, i) => !skipIndices.includes(i)),
        [sortedSources, skipIndices]
    );

    // Default to 720p (or the closest lower option) rather than always maxing
    // out at 1080p - higher bitrates are more prone to stalling on the proxy/CDN.
    // Resolved inline (not via a follow-up effect) so bestSource is correct on
    // the very first render - otherwise the player briefly mounts against the
    // wrong (1080p) source and gets torn down/recreated a tick later, which
    // can leave the <video> element stuck never rendering a frame.
    const bestSource = useMemo(() => {
        if (availableSources.length === 0) return null;
        if (selectedResolution) {
            const match = availableSources.find((s) => s.resolution === selectedResolution);
            if (match) return match;
        }
        return availableSources.find((s) => Number(s.resolution) <= 720) || availableSources[availableSources.length - 1];
    }, [availableSources, selectedResolution]);

    const handleFatalPlaybackError = useCallback((details) => {
        if (!bestSource) return;
        const failedIndex = sortedSources.findIndex((s) => s.url === bestSource.url);
        console.warn(`Source incompatible (${details}), reloading with a different release (index ${failedIndex} skipped)`);
        const newSkip = [...skipIndices, failedIndex];
        window.location.href = `${window.location.pathname}?skip=${newSkip.join(',')}`;
    }, [bestSource, sortedSources, skipIndices]);

    const episodeNumber = useMemo(
        () => episodes.find((e) => e.session === episodeId)?.episode || playInfo?.episode,
        [episodes, episodeId, playInfo]
    );

    const currentIndex = episodes.findIndex((e) => e.session === episodeId);
    const nextEpisode = currentIndex >= 0 ? episodes[currentIndex + 1] : null;
    const prevEpisode = currentIndex > 0 ? episodes[currentIndex - 1] : null;
    const episodeImage = episodes.find((e) => e.session === episodeId)?.snapshot || null;

    const handleProgress = useCallback((currentTime, duration) => {
        if (!user) return;
        api.postProgress({
            animeSession: id,
            animeTitle,
            animeImage,
            episodeSession: episodeId,
            episodeNumber,
            episodeImage,
            progressSeconds: currentTime,
            durationSeconds: duration,
        }).catch(() => {});
    }, [user, id, episodeId, episodeNumber, animeTitle, animeImage, episodeImage]);

    if (loading) {
        return (
            <div className="animate-pulse">
                <div className="aspect-video rounded-xl bg-zinc-900" />
                <div className="mt-4 h-5 w-1/2 rounded bg-zinc-900" />
            </div>
        );
    }
    if (error) return <p className="text-rose-400">{error}</p>;

    return (
        <div>
            <Link href={`/anime/${id}`} className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-brand-400 mb-3 transition-colors">
                <ChevronLeft className="w-4 h-4" /> {animeTitle || 'Back to show'}
            </Link>

            <div className="flex gap-6 flex-col lg:flex-row">
                <div className="flex-1 min-w-0">
                    <h1 className="text-lg sm:text-xl font-semibold mb-3">Episode {episodeNumber}</h1>

                    {!user && (
                        <p className="text-sm text-amber-400 mb-3 px-3 py-2 rounded-lg bg-amber-500/10">
                            <Link href="/login" className="underline font-medium">Log in</Link> to save your watch progress.
                        </p>
                    )}

                    {skipIndices.length > 0 && bestSource && (
                        <p className="text-sm text-amber-400 mb-3 px-3 py-2 rounded-lg bg-amber-500/10">
                            The previous release wasn&apos;t compatible with your browser (unsupported audio/video codec) - switched to a different one.
                        </p>
                    )}

                    {bestSource ? (
                        <>
                            <div className="rounded-xl overflow-hidden ring-1 ring-white/5">
                                <VideoPlayer
                                    key={bestSource.url}
                                    src={api.proxyM3u8(bestSource.url)}
                                    resumeSeconds={resumeSeconds}
                                    onProgress={handleProgress}
                                    onFatalError={handleFatalPlaybackError}
                                />
                            </div>

                            <div className="flex items-center justify-between mt-4">
                                <div className="flex items-center gap-2 text-sm">
                                    {prevEpisode ? (
                                        <Link href={`/watch/${id}/${prevEpisode.session}`} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 hover:border-brand-500/60 hover:text-brand-400 transition-colors">
                                            <ChevronLeft className="w-3.5 h-3.5" /> Prev
                                        </Link>
                                    ) : <span />}
                                </div>

                                {uniqueResolutions.length > 1 && (
                                    <div className="flex items-center gap-1.5">
                                        {uniqueResolutions.map((res) => (
                                            <button
                                                key={res}
                                                onClick={() => setSelectedResolution(res)}
                                                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                                                    (selectedResolution || bestSource?.resolution) === res
                                                        ? 'bg-brand-500 border-brand-500 text-black'
                                                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-brand-500/60'
                                                }`}
                                            >
                                                {res}p
                                            </button>
                                        ))}
                                    </div>
                                )}

                                <div className="flex items-center gap-2 text-sm">
                                    {nextEpisode ? (
                                        <Link href={`/watch/${id}/${nextEpisode.session}`} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 hover:border-brand-500/60 hover:text-brand-400 transition-colors">
                                            Next <ChevronRight className="w-3.5 h-3.5" />
                                        </Link>
                                    ) : <span />}
                                </div>
                            </div>
                        </>
                    ) : (
                        <p className="text-rose-400">
                            {sortedSources.length > 0
                                ? "None of this episode's releases are compatible with your browser (unsupported audio/video codec)."
                                : 'No playable source found for this episode.'}
                        </p>
                    )}
                </div>

                <aside className="lg:w-80 shrink-0">
                    <h2 className="text-sm font-semibold text-zinc-400 mb-2 uppercase tracking-wide">Episodes</h2>
                    <div className="lg:max-h-[70vh] lg:overflow-y-auto space-y-0.5 -mx-2">
                        {episodes.map((ep) => (
                            <EpisodeRow
                                key={ep.session}
                                href={`/watch/${id}/${ep.session}`}
                                episode={ep}
                                active={ep.session === episodeId}
                                progress={progressMap[ep.session]}
                                compact
                            />
                        ))}
                    </div>
                </aside>
            </div>
        </div>
    );
}
