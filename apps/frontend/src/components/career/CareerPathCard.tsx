import type { CareerPath } from "@eduplay/schemas";
import { motion } from "framer-motion";
import type { KeyboardEvent } from "react";
import mapCardBg from "../../assets/image/map-card-bg.webp";
import { cn } from "../ui-game/cn";

interface CareerPathCardProps {
    path: CareerPath;
    onOpen: () => void;
    onDelete: () => void;
}

/** Small "Xh ago" / "Xd ago" formatter — no existing date helper in src/lib to reuse. */
function formatRelativeTime(iso: string): string {
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) return "";
    const diffMs = Date.now() - then;
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return "just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour}h ago`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 30) return `${diffDay}d ago`;
    const diffMonth = Math.floor(diffDay / 30);
    if (diffMonth < 12) return `${diffMonth}mo ago`;
    const diffYear = Math.floor(diffMonth / 12);
    return `${diffYear}y ago`;
}

/** One saved career path, styled as a mission plaque (matches TopicMap's "pick a topic card" look). */
export function CareerPathCard({
    path,
    onOpen,
    onDelete,
}: CareerPathCardProps) {
    const itemCount = path.items.length;
    const subtopicCount = path.items.reduce(
        (sum, item) => sum + item.subtopics.length,
        0,
    );
    const tags = path.items.slice(0, 3).map((item) => item.name);

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen();
        }
    };

    return (
        <motion.div
            role="button"
            tabIndex={0}
            onClick={onOpen}
            onKeyDown={handleKeyDown}
            whileHover={{ y: -3, scale: 1.015 }}
            whileTap={{ scale: 0.98 }}
            className="relative w-full aspect-[4/3] cursor-pointer overflow-visible outline-none"
        >
            <img
                src={mapCardBg}
                alt=""
                aria-hidden
                className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-[0_20px_28px_rgb(var(--wood-border)_/_0.34)]"
            />

            <button
                type="button"
                aria-label="Delete career path"
                onClick={(event) => {
                    event.stopPropagation();
                    onDelete();
                }}
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 border-red-900/70 bg-black/60 text-base text-cream shadow-[0_2px_6px_rgb(0,0,0/0.45)] transition-colors hover:border-red-500 hover:bg-red-900/80"
            >
                🗑️
            </button>

            <div className="pointer-events-none absolute inset-x-[2.25rem] inset-y-[1.95rem] flex flex-col pb-6">
                <div className="mb-4 flex items-start justify-between gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[1rem] bg-cream/12 text-2xl shadow-[inset_0_1px_0_rgb(var(--cream)_/_0.12)]">
                        💼
                    </span>
                    <span className="relative top-5 rounded-full bg-cream/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/80 shadow-[inset_0_1px_0_rgb(var(--cream)_/_0.12)]">
                        {itemCount} {itemCount === 1 ? "career" : "careers"}
                    </span>
                </div>

                <h4 className="line-clamp-2 font-display text-base font-bold leading-snug text-cream">
                    {path.title}
                </h4>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.3em] text-cream/40">
                    Updated {formatRelativeTime(path.updatedAt)}
                </p>

                {tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                        {tags.map((tag) => (
                            <span
                                key={tag}
                                className={cn(
                                    "rounded-full bg-cream/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-cream/65 shadow-[inset_0_1px_0_rgb(var(--cream)_/_0.12)]",
                                )}
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                )}

                <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-cream/72">
                    {subtopicCount} {subtopicCount === 1 ? "skill" : "skills"}{" "}
                    mapped
                </p>
            </div>

            <p className="pointer-events-none absolute inset-x-0 -bottom-6 truncate px-4 text-center text-xs font-semibold uppercase tracking-[0.24em] text-cream/82">
                {path.title}
            </p>
        </motion.div>
    );
}

export default CareerPathCard;
