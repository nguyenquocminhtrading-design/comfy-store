"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface VideoScrubViewerProps {
  lang?: "vi" | "en";
}

const TOTAL_FRAMES = 60;

export default function VideoScrubViewer({ lang = "vi" }: VideoScrubViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentFrame, setCurrentFrame] = useState<number>(1);
  const [loadedRatio, setLoadedRatio] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  // Cache ảnh để vẽ Canvas với 60fps mượt mà
  const imagesRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const lastDrawnFrameRef = useRef<number>(1);
  const playIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Vẽ frame lên Canvas
  const renderFrame = useCallback((index: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let img = imagesRef.current.get(index);
    // Nếu frame chưa load, giữ nguyên frame trước đó tránh bị chớp trắng
    if (!img || !img.complete) {
      img = imagesRef.current.get(lastDrawnFrameRef.current);
    }
    if (!img) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    lastDrawnFrameRef.current = index;
    setCurrentFrame(index);
  }, []);

  // Preload frames thông minh
  useEffect(() => {
    // Kiểm tra prefers-reduced-motion
    if (typeof window !== "undefined") {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      setPrefersReducedMotion(mediaQuery.matches);
    }

    // Tải frame 1 trước để hiện ngay lập tức
    const loadSingleImage = (frameNum: number): Promise<HTMLImageElement> => {
      return new Promise((resolve, reject) => {
        if (imagesRef.current.has(frameNum)) {
          resolve(imagesRef.current.get(frameNum)!);
          return;
        }
        const img = new Image();
        // Hỗ trợ cả định dạng webp (nếu đã render từ Blender) và svg (fallback)
        const frameFormatted = String(frameNum).padStart(3, "0");
        img.src = `/frames/frame_${frameFormatted}.svg`;
        img.onload = () => {
          imagesRef.current.set(frameNum, img);
          resolve(img);
        };
        img.onerror = () => {
          // Thử sang định dạng webp
          img.src = `/frames/frame_${frameFormatted}.webp`;
          img.onload = () => {
            imagesRef.current.set(frameNum, img);
            resolve(img);
          };
          img.onerror = () => reject();
        };
      });
    };

    // Load Frame 1 ngay
    loadSingleImage(1).then(() => {
      renderFrame(1);
      setLoadedRatio(1 / TOTAL_FRAMES);

      // Tải ngầm các frame còn lại
      let loadedCount = 1;
      for (let i = 2; i <= TOTAL_FRAMES; i++) {
        loadSingleImage(i).then(() => {
          loadedCount++;
          setLoadedRatio(loadedCount / TOTAL_FRAMES);
        }).catch(() => {});
      }
    });

    return () => {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    };
  }, [renderFrame]);

  // Thiết lập GSAP ScrollTrigger để scrub khi cuộn chuột
  useEffect(() => {
    if (prefersReducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: container,
        start: "top top+=80",
        end: "+=1200",
        pin: true,
        scrub: 0.5,
        onUpdate: (self) => {
          const target = Math.min(
            TOTAL_FRAMES,
            Math.max(1, Math.round(self.progress * (TOTAL_FRAMES - 1)) + 1)
          );
          renderFrame(target);
        },
      });
    }, container);

    return () => ctx.revert();
  }, [prefersReducedMotion, renderFrame]);

  // Điều khiển thanh kéo Range Slider
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    renderFrame(val);
  };

  // Toggle Auto Play/Pause
  const togglePlay = () => {
    if (isPlaying) {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      playIntervalRef.current = setInterval(() => {
        setCurrentFrame((prev) => {
          const next = prev >= TOTAL_FRAMES ? 1 : prev + 1;
          renderFrame(next);
          return next;
        });
      }, 50); // ~20fps animation loop
    }
  };

  const t = {
    vi: {
      badge: "Phim 3D Dựng Sẵn (Blender Sequence Scrub)",
      title: "Trải Nghiệm Khung Hình Concept 3D Comfy",
      desc: "Cuộn chuột hoặc kéo thanh trượt để điều khiển kịch bản xoay 360° và tách rời các khối hình học concept.",
      disclaimer: "⚠️ Minh họa concept, không mô tả cấu tạo chính thức của sản phẩm Comfy.",
      stage1: "Giai đoạn 1 (Frame 01–30): Xoay 360° góc nhìn toàn cảnh",
      stage2: "Giai đoạn 2 (Frame 31–60): Khối hình học concept bóc tách",
      play: "▶ Tự Động Chạy",
      pause: "⏸ Tạm Dừng",
      frameLabel: "Khung hình",
      loading: "Đang tải dữ liệu khung hình...",
    },
    en: {
      badge: "Pre-rendered 3D Sequence Scrub",
      title: "Comfy 3D Concept Sequence Experience",
      desc: "Scroll page or drag slider to scrub through 360° rotation and geometric concept exploded view.",
      disclaimer: "⚠️ Concept illustration only. Does not depict official Comfy product internal structure.",
      stage1: "Phase 1 (Frames 01–30): 360° Turntable View",
      stage2: "Phase 2 (Frames 31–60): Geometric Exploded View",
      play: "▶ Auto Play",
      pause: "⏸ Pause",
      frameLabel: "Frame",
      loading: "Loading frame sequence...",
    },
  }[lang];

  return (
    <div
      ref={containerRef}
      className="video-scrub-container"
      style={{
        margin: "3rem 0",
        borderRadius: "1.75rem",
        background: "linear-gradient(145deg, #f8fafc 0%, #f1f5f9 100%)",
        border: "1px solid #e2e8f0",
        padding: "2rem 1.5rem",
        boxShadow: "0 20px 35px -10px rgba(0, 0, 0, 0.05)",
      }}
    >
      {/* Tiêu đề & Thông tin */}
      <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
        <span
          style={{
            display: "inline-block",
            padding: "0.3rem 0.85rem",
            borderRadius: "9999px",
            background: "#ccfbf1",
            color: "#0f766e",
            fontSize: "0.75rem",
            fontWeight: "700",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            marginBottom: "0.5rem",
          }}
        >
          {t.badge}
        </span>
        <h3 style={{ fontSize: "1.6rem", fontWeight: "800", color: "#0f172a", margin: "0.3rem 0" }}>
          {t.title}
        </h3>
        <p style={{ fontSize: "0.95rem", color: "#64748b", maxWidth: "620px", margin: "0 auto" }}>
          {t.desc}
        </p>
      </div>

      {/* Vùng Canvas hiển thị 60 frames */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "680px",
          margin: "0 auto",
          aspectRatio: "1/1",
          borderRadius: "1.25rem",
          overflow: "hidden",
          background: "#ffffff",
          boxShadow: "0 10px 25px rgba(0,0,0,0.04)",
          border: "1px solid #e2e8f0",
        }}
      >
        <canvas
          ref={canvasRef}
          width={1080}
          height={1080}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />

        {/* Thanh tiến độ tải */}
        {loadedRatio < 1 && (
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              height: "4px",
              width: `${loadedRatio * 100}%`,
              background: "#0d9488",
              transition: "width 0.2s ease",
            }}
          />
        )}
      </div>

      {/* Điều khiển: Slider & Play/Pause */}
      <div
        style={{
          maxWidth: "680px",
          margin: "1.5rem auto 0 auto",
          background: "#ffffff",
          padding: "1.2rem 1.5rem",
          borderRadius: "1rem",
          border: "1px solid #e2e8f0",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
          <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#334155" }}>
            {t.frameLabel}: {String(currentFrame).padStart(2, "0")} / {TOTAL_FRAMES}
          </span>
          <span
            style={{
              fontSize: "0.8rem",
              fontWeight: "600",
              color: currentFrame <= 30 ? "#0369a1" : "#0d9488",
              background: currentFrame <= 30 ? "#f0f9ff" : "#f0fdfa",
              padding: "0.2rem 0.6rem",
              borderRadius: "0.4rem",
            }}
          >
            {currentFrame <= 30 ? t.stage1 : t.stage2}
          </span>
          <button
            type="button"
            onClick={togglePlay}
            style={{
              padding: "0.35rem 0.85rem",
              borderRadius: "0.5rem",
              border: "1px solid #cbd5e1",
              background: isPlaying ? "#f1f5f9" : "#0d9488",
              color: isPlaying ? "#0f172a" : "#ffffff",
              fontSize: "0.8rem",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            {isPlaying ? t.pause : t.play}
          </button>
        </div>

        {/* Thanh trượt Range Input */}
        <input
          type="range"
          min={1}
          max={TOTAL_FRAMES}
          value={currentFrame}
          onChange={handleSliderChange}
          aria-label={t.frameLabel}
          style={{
            width: "100%",
            accentColor: "#0d9488",
            cursor: "pointer",
            height: "6px",
          }}
        />

        {/* Disclaimer bắt buộc */}
        <div
          style={{
            marginTop: "1rem",
            padding: "0.75rem 1rem",
            background: "#fef3c7",
            borderRadius: "0.5rem",
            border: "1px solid #fde68a",
            textAlign: "center",
          }}
        >
          <span style={{ fontSize: "0.82rem", color: "#92400e", fontWeight: "600" }}>
            {t.disclaimer}
          </span>
        </div>
      </div>
    </div>
  );
}
