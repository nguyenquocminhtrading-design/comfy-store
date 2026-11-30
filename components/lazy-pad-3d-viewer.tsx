"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const Pad3DViewer = dynamic(() => import("@/components/video-scrub-viewer"), {
  ssr: false,
  loading: () => <StaticPadIllustration />,
});

function StaticPadIllustration() {
  return <img className="pad-viewer-placeholder" src="/images/comfy-pad-reference.png" alt="Ảnh tham chiếu hình dáng sản phẩm" />;
}

export default function LazyPad3DViewer({ lang }: { lang: "vi" | "en" }) {
  const regionRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const region = regionRef.current;
    if (!region) return;
    if (typeof window.IntersectionObserver !== "function") {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setShouldLoad(true);
        observer.disconnect();
      }
    }, { rootMargin: "300px" });
    observer.observe(region);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={regionRef} className="pad-viewer-region">
      {shouldLoad ? <Pad3DViewer lang={lang} /> : <StaticPadIllustration />}
    </div>
  );
}
