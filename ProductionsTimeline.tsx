"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ProductionTimelineEntry } from "./timeline-data";

function TimelineEntryContinue({ item }: { item: ProductionTimelineEntry }) {
  if (!item.href) return null;
  const isExternal =
    item.href.startsWith("http://") || item.href.startsWith("https://");
  const className =
    "inline-flex rounded-md px-2 py-1 text-sm font-medium tracking-wide text-[#94c9a4]/95 underline-offset-4 transition-all duration-200 md:text-base " +
    "hover:bg-[#6fe367]/20 hover:text-[#dfffdf] hover:shadow-[0_0_20px_rgba(111,227,103,0.45)] hover:ring-1 hover:ring-[#6fe367]/60";

  if (isExternal) {
    return (
      <a
        href={item.href}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${item.title}（在新标签页打开）`}
      >
        More Info
      </a>
    );
  }

  return (
    <Link href={item.href} className={className} aria-label={`${item.title} — More Info`}>
      More Info
    </Link>
  );
}

function TimelineEntryMedia({ item }: { item: ProductionTimelineEntry }) {
  if (!item.imageSrc?.trim()) return null;
  return (
    <TimelineLazyImage
      src={item.imageSrc}
      alt={item.imageAlt?.trim() ? item.imageAlt : item.title}
    />
  );
}

function TimelineLazyImage({ src, alt }: { src: string; alt: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setShouldLoad(true);
      },
      { rootMargin: "180px 0px", threshold: 0.01 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative aspect-video w-full max-w-xl overflow-hidden rounded-xl border border-[#6fe367]/25 bg-black/40 shadow-[0_0_24px_-8px_rgba(111,227,103,0.45)]"
    >
      <div
        aria-hidden
        className={`absolute inset-0 bg-linear-to-br from-[#0d2a14]/90 via-black/60 to-transparent transition-opacity duration-500 ${loaded ? "opacity-0" : "opacity-100"}`}
      />
      <div
        aria-hidden
        className={`absolute inset-0 animate-pulse bg-[#05210c]/70 transition-opacity duration-500 ${loaded ? "opacity-0 pointer-events-none" : "opacity-100"}`}
      />
      {shouldLoad && (
        <Image
          src={src}
          alt={alt}
          fill
          className={`object-cover transition-opacity duration-700 ease-out ${loaded ? "opacity-100" : "opacity-0"}`}
          sizes="(max-width: 768px) 100vw, 640px"
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          onLoad={() => setLoaded(true)}
        />
      )}
    </div>
  );
}

type Props = {
  entries: ProductionTimelineEntry[];
};

type TimelineRow =
  | { kind: "year"; year: number; key: string }
  | {
      kind: "entry";
      item: ProductionTimelineEntry;
      entryIndex: number;
      key: string;
    };

function YearSpineNode({ year }: { year: number }) {
  return (
    <>
      <div className="relative flex min-h-15 justify-center py-2 md:hidden">
        <time
          dateTime={`${year}-01-01`}
          className="absolute left-[17px] top-1/2 z-10 flex size-13 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-[#6fe367] bg-[#0a140c] text-base font-semibold tabular-nums text-[#dfffdf] shadow-[0_0_28px_rgba(111,227,103,0.55)]"
        >
          {year}
        </time>
      </div>
      <div className="relative hidden py-5 md:flex md:min-h-22 md:justify-center">
        <time
          dateTime={`${year}-01-01`}
          className="absolute left-1/2 top-1/2 z-20 flex size-19 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-[#6fe367] bg-[#0a140c] text-xl font-semibold tabular-nums tracking-tight text-[#dfffdf] shadow-[0_0_36px_rgba(111,227,103,0.55)]"
        >
          {year}
        </time>
      </div>
    </>
  );
}

function TimelineEntryBody({
  item,
  side,
}: {
  item: ProductionTimelineEntry;
  side: "left" | "right";
}) {
  const right = side === "right";
  return (
    <div
      className={`flex w-full max-w-xl flex-col gap-4 pt-0.5 ${right ? "items-end text-right" : "items-start text-left"}`}
    >
      <time
        dateTime={item.dateISO}
        className={`text-xs font-medium uppercase tracking-[0.2em] text-[#86fd86]/90 md:text-sm ${right ? "text-right" : ""}`}
      >
        {item.title}
      </time>
      <TimelineEntryMedia item={item} />
      <p className="text-[0.95rem] leading-relaxed text-[#dfffdf]/90 md:text-base">
        {item.summary}
      </p>
      <TimelineEntryContinue item={item} />
    </div>
  );
}

export default function ProductionsTimeline({ entries }: Props) {
  const rows = useMemo(() => {
    const ordered = [...entries].sort(
      (a, b) =>
        new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime(),
    );
    const out: TimelineRow[] = [];
    let lastYear: number | null = null;
    let entryIndex = 0;
    for (const item of ordered) {
      const year = new Date(item.dateISO).getFullYear();
      if (lastYear !== year) {
        out.push({ kind: "year", year, key: `year-${year}` });
        lastYear = year;
      }
      out.push({
        kind: "entry",
        item,
        entryIndex,
        key: `${entryIndex}-${item.id}`,
      });
      entryIndex += 1;
    }
    return out;
  }, [entries]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col px-5 pb-24 pt-28 md:max-w-6xl">
      <header className="mb-14 text-center">
        <h1 className="text-6xl font-semibold tracking-tight text-[#dfffdf] drop-shadow-[0_0_12px_rgba(111,227,103,0.35)]">
          - Productions -
        </h1>
      </header>

      <div className="relative">
        {/* Mobile: left spine */}
        <div
          className="absolute bottom-10 left-[17px] top-14 w-px bg-linear-to-b from-[#6fe367]/15 via-[#6fe367]/45 to-transparent md:hidden"
          aria-hidden
        />
        {/* Desktop: centered spine */}
        <div
          className="absolute bottom-10 left-1/2 top-14 hidden w-px -translate-x-1/2 bg-linear-to-b from-[#6fe367]/15 via-[#6fe367]/45 to-transparent md:block"
          aria-hidden
        />

        <ol className="relative flex flex-col gap-0 pl-10 md:pl-0">
          {rows.map((row, rowIndex) => {
            if (row.kind === "year") {
              const isLast = rowIndex === rows.length - 1;
              return (
                <li
                  key={row.key}
                  className={`relative ${isLast ? "pb-2" : "pb-8 md:pb-10"}`}
                >
                  <YearSpineNode year={row.year} />
                </li>
              );
            }

            const { item, entryIndex } = row;
            const onRight = entryIndex % 2 === 0;
            const isLast = rowIndex === rows.length - 1;
            return (
              <li
                key={row.key}
                className={`relative ${isLast ? "pb-2" : "pb-14 md:pb-16"}`}
              >
                {/* Mobile layout */}
                <span
                  className="absolute left-[17px] top-3 size-3.5 -translate-x-1/2 rounded-full border-2 border-[#6fe367] bg-[#0a140c] shadow-[0_0_12px_rgba(111,227,103,0.85)] md:hidden"
                  aria-hidden
                />
                <div className="flex flex-col gap-4 pt-0.5 md:hidden">
                  <time
                    dateTime={item.dateISO}
                    className="text-xs font-medium uppercase tracking-[0.2em] text-[#86fd86]/90"
                  >
                    {item.title}
                  </time>
                  <TimelineEntryMedia item={item} />
                  <p className="max-w-xl text-[0.95rem] leading-relaxed text-[#dfffdf]/90">
                    {item.summary}
                  </p>
                  <TimelineEntryContinue item={item} />
                </div>

                {/* Desktop: left / right around center line */}
                <div className="relative hidden min-h-px md:flex">
                  <div className="flex w-1/2 shrink-0 justify-end pr-8 lg:pr-14">
                    {!onRight && <TimelineEntryBody item={item} side="right" />}
                  </div>
                  <span
                    className="absolute left-1/2 top-3 z-10 size-3.5 -translate-x-1/2 rounded-full border-2 border-[#6fe367] bg-[#0a140c] shadow-[0_0_12px_rgba(111,227,103,0.85)]"
                    aria-hidden
                  />
                  <div className="flex w-1/2 shrink-0 justify-start pl-8 lg:pl-14">
                    {onRight && <TimelineEntryBody item={item} side="left" />}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
