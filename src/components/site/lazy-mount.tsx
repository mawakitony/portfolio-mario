"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentProps } from "react";

const ImageBoard = dynamic(() => import("@/components/site/image-board").then((mod) => mod.ImageBoard), {
  loading: () => <div className="min-h-72 rounded-2xl bg-secondary/40" aria-hidden />,
});

const ImagesShowcase = dynamic(
  () => import("@/components/site/images-showcase").then((mod) => mod.ImagesShowcase),
  {
    loading: () => <div className="min-h-[28rem] bg-secondary/30" aria-hidden />,
  },
);

const VideoBand = dynamic(() => import("@/components/site/video-band").then((mod) => mod.VideoBand), {
  loading: () => <div className="mx-auto min-h-[28rem] max-w-5xl rounded-2xl bg-secondary/40" aria-hidden />,
});

const ContactForm = dynamic(() => import("@/components/site/contact-form").then((mod) => mod.ContactForm), {
  loading: () => <div className="min-h-80 rounded-2xl bg-secondary/40" aria-hidden />,
});

function WhenVisible({
  children,
  minHeightClass,
  rootMargin = "280px 0px",
}: {
  children: (ready: boolean) => React.ReactNode;
  minHeightClass: string;
  rootMargin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || ready) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setReady(true);
        io.disconnect();
      },
      { rootMargin, threshold: 0.01 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [ready, rootMargin]);

  return (
    <div ref={ref} className={ready ? undefined : minHeightClass}>
      {children(ready)}
    </div>
  );
}

export function LazyImageBoard(props: ComponentProps<typeof ImageBoard>) {
  return (
    <WhenVisible minHeightClass="min-h-72">
      {(ready) => (ready ? <ImageBoard {...props} /> : null)}
    </WhenVisible>
  );
}

export function LazyImagesShowcase(props: ComponentProps<typeof ImagesShowcase>) {
  return (
    <WhenVisible minHeightClass="min-h-[28rem]">
      {(ready) => (ready ? <ImagesShowcase {...props} /> : null)}
    </WhenVisible>
  );
}

export function LazyVideoBand(props: ComponentProps<typeof VideoBand>) {
  return (
    <WhenVisible minHeightClass="min-h-[28rem]">
      {(ready) => (ready ? <VideoBand {...props} /> : null)}
    </WhenVisible>
  );
}

export function LazyContactForm(props: ComponentProps<typeof ContactForm>) {
  return (
    <WhenVisible minHeightClass="min-h-80">
      {(ready) => (ready ? <ContactForm {...props} /> : null)}
    </WhenVisible>
  );
}
