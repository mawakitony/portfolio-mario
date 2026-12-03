"use client";

import dynamic from "next/dynamic";

const SmoothScroll = dynamic(() => import("@/components/site/smooth-scroll").then((mod) => mod.SmoothScroll), {
  ssr: false,
});

export function DesktopEnhancements() {
  return <SmoothScroll />;
}
