export function CardSkeleton() {
    return (
        <div className="animate-pulse">
            <div className="aspect-[2/3] rounded-xl bg-zinc-800 skeleton animate-shimmer" />
            <div className="mt-2 h-3.5 rounded bg-zinc-800 w-5/6" />
            <div className="mt-1.5 h-3 rounded bg-zinc-800 w-1/2" />
        </div>
    );
}

export function CardGridSkeleton({ count = 12 }) {
    return (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
            {Array.from({ length: count }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
    );
}

export function EpisodeRowSkeleton({ count = 6 }) {
    return (
        <div className="space-y-3">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="flex gap-3 animate-pulse">
                    <div className="w-32 sm:w-40 aspect-video rounded-lg bg-zinc-800 shrink-0" />
                    <div className="flex-1 space-y-2 py-1">
                        <div className="h-3.5 rounded bg-zinc-800 w-2/3" />
                        <div className="h-3 rounded bg-zinc-800 w-1/3" />
                    </div>
                </div>
            ))}
        </div>
    );
}
