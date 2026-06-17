import Link from 'next/link';
import { proxyImage } from '../lib/api';
import { formatDuration, progressPercent } from '../lib/format';

export default function EpisodeRow({ href, episode, active, progress, compact }) {
    const duration = formatDuration(episode.duration);
    const pct = progress ? progressPercent(progress.progressSeconds, progress.durationSeconds) : 0;
    const watched = progress?.completed;

    return (
        <Link
            href={href}
            className={`group flex gap-3 ${compact ? '' : 'sm:gap-4'} p-2 rounded-xl transition-colors ${active ? 'bg-zinc-800/80' : 'hover:bg-zinc-900'}`}
        >
            <div className={`relative ${compact ? 'w-28' : 'w-32 sm:w-44'} aspect-video rounded-lg overflow-hidden bg-zinc-800 shrink-0`}>
                {episode.snapshot ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={proxyImage(episode.snapshot)} alt="" loading="lazy" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-zinc-800" />
                )}

                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow">
                        <path d="M6 4l14 8-14 8V4z" />
                    </svg>
                </div>

                {duration && (
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-medium text-zinc-100">
                        {duration}
                    </span>
                )}

                {pct > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/50">
                        <div className="h-full bg-brand-500" style={{ width: `${pct}%` }} />
                    </div>
                )}
            </div>

            <div className="flex-1 min-w-0 py-0.5">
                <p className={`text-sm font-medium leading-snug line-clamp-2 ${active ? 'text-brand-400' : 'group-hover:text-brand-400'} transition-colors`}>
                    Episode {episode.episode}{episode.title ? ` · ${episode.title}` : ''}
                </p>
                <div className="flex items-center gap-2 mt-1.5 text-xs text-zinc-500">
                    {episode.audio && (
                        <span className="px-1.5 py-0.5 rounded bg-zinc-800 uppercase tracking-wide text-[10px] font-medium text-zinc-400">
                            {episode.audio === 'jpn' ? 'SUB' : 'DUB'}
                        </span>
                    )}
                    {episode.filler && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px] font-medium">Filler</span>
                    )}
                    {watched && <span className="text-emerald-400 text-[10px] font-medium">Watched</span>}
                    {!watched && pct > 0 && <span className="text-[10px] font-medium">{pct}% watched</span>}
                </div>
            </div>
        </Link>
    );
}
