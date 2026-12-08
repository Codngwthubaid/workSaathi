import { useState } from "react";
import { cn } from "@/lib/utils";

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: string;
}

const DEFAULT_FALLBACK = "/images/services/house-1.jpg";

export const SafeImage = ({ src, alt, className, fallback = DEFAULT_FALLBACK, ...props }: SafeImageProps) => {
  const [failed, setFailed] = useState(false);
  const resolved = failed || !src ? fallback : src;
  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      className={cn("bg-surface object-cover", className)}
      onError={() => {
        if (!failed) setFailed(true);
      }}
      {...props}
    />
  );
};
