"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

function subscribe() {
  return () => {};
}

function BrandName({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn("font-extrabold tracking-[0.14em] text-foreground uppercase", className)}>
      {name}
    </span>
  );
}

export function BrandLogo({
  name,
  logoLightUrl,
  logoDarkUrl,
  className,
}: {
  name: string;
  logoLightUrl?: string | null;
  logoDarkUrl?: string | null;
  className?: string;
}) {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";
  const [failed, setFailed] = useState(false);

  const lightSrc = logoLightUrl ?? null;
  const darkSrc = logoDarkUrl ?? null;
  const src = isDark ? darkSrc ?? lightSrc : lightSrc ?? darkSrc;

  if (!src || failed) {
    return <BrandName name={name} className={className} />;
  }

  // Existing asset is light-on-transparent (for dark UI). Until a dark logo arrives, invert in light mode.
  const invertForLight = !isDark && !lightSrc && Boolean(darkSrc);

  return (
    <Image
      src={src}
      alt={name}
      width={160}
      height={48}
      className={cn(
        "h-8 w-auto max-w-[9.5rem] object-contain object-left",
        invertForLight && "brightness-0",
        className,
      )}
      priority
      onError={() => setFailed(true)}
    />
  );
}
