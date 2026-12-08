/* eslint-disable @next/next/no-img-element */

interface MediaContainerProps {
  src: string;
  alt?: string;
  type?: "image" | "video";
  fit?: "cover" | "contain";
  caption?: string;
  className?: string;
}

export function MediaContainer({
  src,
  alt = "",
  type = "image",
  fit = "cover",
  caption,
  className = "",
}: MediaContainerProps) {
  const isContain = fit === "contain";

  return (
    <figure className="my-6">
      <div
        className={`ring-4 ring-muted w-full rounded-lg overflow-hidden flex items-center justify-center ${
          isContain ? "bg-muted/30 p-2 border border-border" : "h-[300px]"
        } ${className}`}
      >
        {type === "image" ? (
          <img
            src={src}
            alt={alt}
            className={
              isContain
                ? "w-full h-auto max-h-[520px] object-contain rounded"
                : "w-full h-full object-cover object-center max-w-full max-h-full"
            }
          />
        ) : (
          <video
            src={src}
            className="w-full h-full object-cover object-center max-w-full max-h-full"
            controls
          />
        )}
      </div>
      {caption && (
        <figcaption className="mt-2 text-center text-xs text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
