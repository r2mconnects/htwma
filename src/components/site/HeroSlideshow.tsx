import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { StorageImage } from "@/components/StorageImage";
import { useContent, useSlideInterval, type ContentRow } from "@/lib/content";
import { cn } from "@/lib/utils";

export function Slideshow({
  slides,
  seconds = 3,
  className,
}: {
  slides: Pick<ContentRow, "id" | "image_path" | "alt_text" | "title" | "description">[];
  seconds?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const count = slides.length;
  const current = count ? index % count : 0;
  useEffect(() => {
    if (paused || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % count),
      Math.max(1, seconds) * 1000,
    );
    return () => window.clearInterval(timer);
  }, [count, seconds, paused, hovered]);
  if (!count)
    return <div className={cn("bg-navy", className)} aria-label="No slideshow images published" />;
  return (
    <div
      className={cn("relative overflow-hidden bg-navy", className)}
      role="region"
      aria-label="Association homepage slideshow"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          aria-hidden={i !== current}
          className={cn(
            "absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none",
            i === current ? "opacity-100" : "opacity-0",
          )}
        >
          <StorageImage
            bucket="public-media"
            path={slide.image_path}
            alt={slide.alt_text || slide.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-12 pb-12 pt-12 text-white">
            <p className="font-semibold">{slide.title}</p>
            <p className="line-clamp-2 text-sm">{slide.description}</p>
          </div>
        </div>
      ))}
      <button
        type="button"
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 rounded-full bg-navy/80 p-2 text-white"
        onClick={() => setIndex((current + count - 1) % count)}
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        aria-label="Next slide"
        className="absolute right-3 top-1/2 rounded-full bg-navy/80 p-2 text-white"
        onClick={() => setIndex((current + 1) % count)}
      >
        <ChevronRight />
      </button>
      <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3">
        {slides.map((s, i) => (
          <button
            type="button"
            key={s.id}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === current ? "true" : undefined}
            className={cn(
              "size-3 rounded-full border border-white",
              i === current ? "bg-white" : "bg-navy/50",
            )}
            onClick={() => setIndex(i)}
          />
        ))}
        <button
          type="button"
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          className="text-white"
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
        </button>
      </div>
    </div>
  );
}
export function HeroSlideshow({ className }: { className?: string }) {
  const slides = useContent("homepage_slides", true);
  const interval = useSlideInterval();
  return (
    <Slideshow
      slides={slides.data ?? []}
      seconds={interval.data ?? 3}
      {...(className ? { className } : {})}
    />
  );
}
