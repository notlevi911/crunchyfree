import Link from 'next/link';
import { proxyImage } from '../lib/api';

export default function AnimeCard({ session, title, image, subtitle, badge }) {
    return (
        <Link href={`/anime/${session}`} className="group block">
            <div className="aspect-[2/3] rounded-xl overflow-hidden bg-zinc-900 relative ring-1 ring-white/5 group-hover:ring-brand-500/50 transition-all">
                {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={proxyImage(image)}
                        alt={title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-600 text-sm bg-zinc-900">No image</div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                    <span className="flex items-center justify-center w-9 h-9 rounded-full bg-brand-500 text-black shadow-lg">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 translate-x-[1px]">
                            <path d="M6 4l14 8-14 8V4z" />
                        </svg>
                    </span>
                </div>

                {badge && (
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/70 text-[10px] font-medium uppercase tracking-wide text-zinc-200">
                        {badge}
                    </span>
                )}
            </div>
            <p className="mt-2 text-sm font-medium leading-snug line-clamp-2 group-hover:text-brand-400 transition-colors">{title}</p>
            {subtitle && <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>}
        </Link>
    );
}
