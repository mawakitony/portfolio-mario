"use client";

import dynamic from "next/dynamic";

const SmoothScroll = dynamic(() => import("@/components/site/smooth-scroll").then((mod) => mod.SmoothScroll), {
  ssr: false,
});

const CustomCursor = dynamic(() => import("@/components/site/custom-cursor").then((mod) => mod.CustomCursor), {
  ssr: false,
});

export function DesktopEnhancements() {
  return (
    <>
      <SmoothScroll />
      <CustomCursor />
    </>
  );
}
