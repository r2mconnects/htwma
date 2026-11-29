import { useState } from "react";
import type { ReactNode } from "react";
import type { StorageBucket } from "@/lib/data/types";
import { useFileUrl } from "@/lib/data/hooks";
import { initials } from "@/lib/members";
import { cn } from "@/lib/utils";

/** Shows a stored image from Supabase Storage (public URL or short-lived signed URL) or direct URL. */
export function StorageImage({
  bucket,
  path,
  alt,
  className,
  fallbackName,
  fallback,
}: {
  bucket: StorageBucket;
  path: string | null;
  alt: string;
  className?: string;
  fallbackName?: string;
  fallback?: ReactNode;
}) {
  const { data: url, isLoading } = useFileUrl(bucket, path);
  const source = path?.startsWith("/") ? path : url;
  const [failedSource, setFailedSource] = useState<string | null>(null);
  if (source && failedSource !== source)
    return (
      <img
        src={source}
        onError={() => setFailedSource(source)}
        alt={alt}
        className={cn("object-cover", className)}
        loading="lazy"
      />
    );
  if (fallback && !isLoading) return <>{fallback}</>;
  return (
    <div
      className={cn(
        "grid place-items-center bg-secondary font-display font-bold text-navy",
        isLoading && path && "animate-pulse",
        className,
      )}
      aria-label={alt}
      role="img"
    >
      {fallbackName ? initials(fallbackName) : ""}
    </div>
  );
}
