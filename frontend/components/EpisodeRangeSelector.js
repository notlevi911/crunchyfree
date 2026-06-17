// Crunchyroll-style "1-30 / 31-60 / ..." chunking - relies on the releases
// endpoint's own server-side pagination (perPage episodes per chunk).
export default function EpisodeRangeSelector({ currentPage, lastPage, perPage, onChange }) {
    if (!lastPage || lastPage <= 1) return null;

    const pages = Array.from({ length: lastPage }, (_, i) => i + 1);

    return (
        <div className="flex flex-wrap gap-2">
            {pages.map((page) => {
                const from = (page - 1) * perPage + 1;
                const to = page * perPage;
                const active = page === currentPage;
                return (
                    <button
                        key={page}
                        onClick={() => onChange(page)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                            active
                                ? 'bg-brand-500 border-brand-500 text-black'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-brand-500/60 hover:text-brand-400'
                        }`}
                    >
                        {from}-{to}
                    </button>
                );
            })}
        </div>
    );
}
