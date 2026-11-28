"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface PadViewerProps {
  lang?: "vi" | "en";
}

export default function Pad3DViewer({ lang = "vi" }: PadViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeLayer, setActiveLayer] = useState<string>("all");
  const [exploded, setExploded] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);

  // References to 3D objects to animate exploded view
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const layersRef = useRef<{
    topSheet?: THREE.Mesh;
    coreLayer?: THREE.Mesh;
    wings?: THREE.Group;
    bottomFilm?: THREE.Mesh;
    releasePaper?: THREE.Mesh;
    grooves?: THREE.LineSegments;
  }>({});

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 8);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xfff7ed, 1.8);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 1024;
    directionalLight.shadow.mapSize.height = 1024;
    scene.add(directionalLight);

    const softFillLight = new THREE.DirectionalLight(0xe0f2fe, 0.8);
    softFillLight.position.set(-5, -5, -5);
    scene.add(softFillLight);

    // Root Group
    const padGroup = new THREE.Group();
    scene.add(padGroup);

    // Helper: Create Pad Shape (Ergonomic contoured body)
    const shape = new THREE.Shape();
    // Start top center
    shape.moveTo(0, 2.3);
    shape.bezierCurveTo(0.9, 2.3, 1.1, 1.4, 0.85, 0.5); // Top right shoulder
    shape.bezierCurveTo(0.7, 0.1, 0.65, -0.2, 0.75, -0.7); // Middle curve
    shape.bezierCurveTo(1.0, -1.5, 0.9, -2.4, 0, -2.4); // Bottom right to bottom center
    shape.bezierCurveTo(-0.9, -2.4, -1.0, -1.5, -0.75, -0.7); // Bottom left
    shape.bezierCurveTo(-0.65, -0.2, -0.7, 0.1, -0.85, 0.5); // Middle left
    shape.bezierCurveTo(-1.1, 1.4, -0.9, 2.3, 0, 2.3); // Top left to top center

    // 1. Release Paper / Adhesive base (Lớp keo & giấy bọc dán)
    const baseGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.02,
    });
    baseGeo.center();
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a, // Vàng nhạt tượng trưng giấy silicon
      roughness: 0.4,
      metalness: 0.05,
    });
    const releasePaper = new THREE.Mesh(baseGeo, baseMat);
    releasePaper.position.y = -0.15;
    releasePaper.rotation.x = -Math.PI / 2;
    releasePaper.receiveShadow = true;
    padGroup.add(releasePaper);

    // 2. Breathable Bio-based Back Film (Màng đáy sinh học thoáng khí)
    const filmMat = new THREE.MeshStandardMaterial({
      color: 0xdcfce7, // Xanh lá pastel tươi mát
      roughness: 0.5,
      metalness: 0.05,
    });
    const bottomFilm = new THREE.Mesh(baseGeo, filmMat);
    bottomFilm.position.y = -0.06;
    bottomFilm.rotation.x = -Math.PI / 2;
    bottomFilm.castShadow = true;
    padGroup.add(bottomFilm);

    // 3. Wings (Cánh chống tràn mềm 2 bên)
    const wingsGroup = new THREE.Group();
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.7);
    wingShape.bezierCurveTo(0.9, 0.5, 0.9, -0.5, 0, -0.7);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.7,
      metalness: 0.0,
    });

    // Right Wing
    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.set(0.65, 0, 0);
    rightWing.rotation.x = -Math.PI / 2;
    rightWing.rotation.y = -0.08;
    wingsGroup.add(rightWing);

    // Left Wing
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(-0.65, 0, 0);
    leftWing.rotation.x = -Math.PI / 2;
    leftWing.rotation.y = Math.PI + 0.08;
    wingsGroup.add(leftWing);

    wingsGroup.position.y = 0;
    padGroup.add(wingsGroup);

    // 4. Bio Core (Lõi thấm sinh học kháng khuẩn)
    const coreShape = new THREE.Shape();
    coreShape.moveTo(0, 1.8);
    coreShape.bezierCurveTo(0.65, 1.8, 0.75, 1.0, 0.55, 0.4);
    coreShape.bezierCurveTo(0.45, 0.0, 0.45, -0.2, 0.55, -0.6);
    coreShape.bezierCurveTo(0.75, -1.2, 0.65, -1.9, 0, -1.9);
    coreShape.bezierCurveTo(-0.65, -1.9, -0.75, -1.2, -0.55, -0.6);
    coreShape.bezierCurveTo(-0.45, -0.2, -0.45, 0.0, -0.55, 0.4);
    coreShape.bezierCurveTo(-0.75, 1.0, -0.65, 1.8, 0, 1.8);

    const coreGeo = new THREE.ExtrudeGeometry(coreShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.04,
      bevelThickness: 0.03,
    });
    coreGeo.center();
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd, // Xanh da trời nhạt đại diện sợi cellulose thấm hút
      roughness: 0.6,
      metalness: 0.0,
    });
    const coreLayer = new THREE.Mesh(coreGeo, coreMat);
    coreLayer.position.y = 0.06;
    coreLayer.rotation.x = -Math.PI / 2;
    coreLayer.castShadow = true;
    padGroup.add(coreLayer);

    // 5. 100% Organic Cotton Top Sheet (Bề mặt bông hữu cơ siêu êm)
    const topGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelSegments: 5,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    });
    topGeo.center();
    const topMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.0,
    });
    const topSheet = new THREE.Mesh(topGeo, topMat);
    topSheet.position.y = 0.15;
    topSheet.rotation.x = -Math.PI / 2;
    topSheet.castShadow = true;
    padGroup.add(topSheet);

    // Embossed Flow Channels (Rãnh dập nổi chống tràn uốn lượn)
    const curve1 = new THREE.EllipseCurve(0, 0, 0.4, 1.2, 0, 2 * Math.PI, false, 0);
    const points = curve1.getPoints(50);
    const grooveGeo = new THREE.BufferGeometry().setFromPoints(
      points.map((p) => new THREE.Vector3(p.x, 0.005, p.y))
    );
    const grooveMat = new THREE.LineBasicMaterial({ color: 0x93c5fd, linewidth: 2 });
    const grooveLine = new THREE.Line(grooveGeo, grooveMat);
    topSheet.add(grooveLine);

    layersRef.current = {
      releasePaper,
      bottomFilm,
      wings: wingsGroup,
      coreLayer,
      topSheet,
    };

    // Controls: Mouse Interaction (Rotate / Tilt)
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      padGroup.rotation.y += deltaX * 0.008;
      padGroup.rotation.x += deltaY * 0.008;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    // Touch Support
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        prevMouseX = e.touches[0].clientX;
        prevMouseY = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - prevMouseX;
      const deltaY = e.touches[0].clientY - prevMouseY;
      padGroup.rotation.y += deltaX * 0.008;
      padGroup.rotation.x += deltaY * 0.008;
      prevMouseX = e.touches[0].clientX;
      prevMouseY = e.touches[0].clientY;
    };

    const onTouchEnd = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    dom.addEventListener("touchstart", onTouchStart);
    window.addEventListener("touchmove", onTouchMove);
    window.addEventListener("touchend", onTouchEnd);

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (autoRotate && !isDragging) {
        padGroup.rotation.y += 0.5 * delta;
      }

      // Smooth floating tilt
      padGroup.position.y = Math.sin(clock.getElapsedTime() * 1.5) * 0.08;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      dom.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      dom.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      if (container.contains(dom)) {
        container.removeChild(dom);
      }
      renderer.dispose();
    };
  }, [autoRotate]);

  // Handle Layer Explosion animation
  useEffect(() => {
    const { topSheet, coreLayer, wings, bottomFilm, releasePaper } = layersRef.current;
    if (!topSheet || !coreLayer || !wings || !bottomFilm || !releasePaper) return;

    if (exploded) {
      topSheet.position.y = 0.9;
      coreLayer.position.y = 0.45;
      wings.position.y = 0.1;
      bottomFilm.position.y = -0.3;
      releasePaper.position.y = -0.75;
    } else {
      topSheet.position.y = 0.15;
      coreLayer.position.y = 0.06;
      wings.position.y = 0;
      bottomFilm.position.y = -0.06;
      releasePaper.position.y = -0.15;
    }
  }, [exploded]);

  // Handle Highlighting specific layer
  useEffect(() => {
    const { topSheet, coreLayer, wings, bottomFilm, releasePaper } = layersRef.current;
    if (!topSheet || !coreLayer || !wings || !bottomFilm || !releasePaper) return;

    const setOpacity = (obj: THREE.Mesh | THREE.Group, isTarget: boolean) => {
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          child.material.transparent = true;
          child.material.opacity = isTarget || activeLayer === "all" ? 1.0 : 0.25;
        }
      });
    };

    setOpacity(topSheet, activeLayer === "top");
    setOpacity(coreLayer, activeLayer === "core");
    setOpacity(wings, activeLayer === "wings");
    setOpacity(bottomFilm, activeLayer === "bottom");
    setOpacity(releasePaper, activeLayer === "paper");
  }, [activeLayer]);

  const t = {
    vi: {
      badge: "Mô phỏng 3D Tương tác",
      title: "Giải Phẫu Cấu Trúc BVS Comfy Tự Nhiên",
      desc: "Khám phá từng lớp bảo vệ sinh học: từ bề mặt 100% sợi bông hữu cơ êm ái đến lõi thực vật siêu thấm khóa ẩm chống tràn.",
      all: "Xem toàn bộ",
      explodedView: "Tách lớp (Exploded)",
      compactView: "Gộp lớp",
      rotateOn: "Dừng xoay",
      rotateOff: "Tự xoay",
      top: "1. Bề mặt 100% Bông Hữu Cơ GOTS",
      topDesc: "Không tẩy trắng clo, không huỳnh quang, siêu êm dịu nâng niu làn da nhạy cảm.",
      core: "2. Lõi Siêu Thấm Hút Bio-Cellulose",
      coreDesc: "Khóa chặt chất lỏng lập tức, ngăn ngừa trào ngược tối đa gấp 3 lần.",
      wings: "3. Cánh Chống Tràn Công Thái Học",
      wingsDesc: "Bám dính chắc chắn, co giãn nhẹ nhàng theo từng chuyển động ngày & đêm.",
      bottom: "4. Màng Đáy Sinh Học Phân Hủy Tự Nhiên",
      bottomDesc: "Màng thở siêu vi điểm thông thoáng, tự phân hủy hoàn toàn trong đất.",
      paper: "5. Giấy Bọc Dán Keo An Toàn",
      paperDesc: "Keo sinh học không hóa chất độc hại, bóc êm không để lại vệt bám quần lót.",
      tip: "💡 Nhấp & kéo để xoay 360° | Dùng nút Tách Lớp để xem cấu trúc bên trong",
    },
    en: {
      badge: "Interactive 3D Simulation",
      title: "Anatomy of Comfy Organic Pad",
      desc: "Explore every layer of natural protection: from the 100% cloud-like organic cotton top sheet to the high-absorbency bio-core.",
      all: "View All",
      explodedView: "Exploded View",
      compactView: "Compact View",
      rotateOn: "Pause Rotate",
      rotateOff: "Auto Rotate",
      top: "1. 100% GOTS Organic Cotton Cover",
      topDesc: "Zero chlorine, zero fragrance, skin-friendly and hypoallergenic.",
      core: "2. High-Absorbency Plant Bio-Core",
      coreDesc: "Locks fluid instantly, anti-leakage with superior breathability.",
      wings: "3. Ergonomic Stay-Put Wings",
      wingsDesc: "Secures comfortably without slipping during high motion.",
      bottom: "4. Compostable Breathable Backing",
      bottomDesc: "Micro-porous natural film that fully degrades in the soil.",
      paper: "5. Non-Toxic Adhesive Strip",
      paperDesc: "Food-grade adhesive leaving zero sticky residue.",
      tip: "💡 Click & drag to rotate 360° | Toggle Exploded View to inspect interior",
    },
  }[lang];

  return (
    <div className="pad-viewer-wrapper" style={{ margin: "2.5rem 0", borderRadius: "1.5rem", background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)", border: "1px solid rgba(226, 232, 240, 0.8)", overflow: "hidden", boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.05)" }}>
      {/* Header Info */}
      <div style={{ padding: "1.5rem 1.5rem 0.5rem 1.5rem", textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "0.25rem 0.75rem", borderRadius: "9999px", background: "#dcfce7", color: "#166534", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>
          {t.badge}
        </span>
        <h3 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", margin: "0.25rem 0" }}>
          {t.title}
        </h3>
        <p style={{ fontSize: "0.95rem", color: "#64748b", maxWidth: "600px", margin: "0 auto" }}>
          {t.desc}
        </p>
      </div>

      {/* 3D Canvas Box */}
      <div style={{ position: "relative", width: "100%", height: "420px", cursor: "grab" }}>
        <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

        {/* Floating Controls Overlay */}
        <div style={{ position: "absolute", bottom: "1rem", left: "1rem", right: "1rem", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", pointerEvents: "none" }}>
          <div style={{ pointerEvents: "auto", display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              onClick={() => setExploded(!exploded)}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "0.75rem",
                border: "none",
                background: exploded ? "#059669" : "#ffffff",
                color: exploded ? "#ffffff" : "#0f172a",
                fontWeight: "600",
                fontSize: "0.85rem",
                boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              {exploded ? t.compactView : t.explodedView}
            </button>
            <button
              type="button"
              onClick={() => setAutoRotate(!autoRotate)}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "0.75rem",
                border: "none",
                background: "#ffffff",
                color: "#334155",
                fontWeight: "600",
                fontSize: "0.85rem",
                boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                cursor: "pointer",
              }}
            >
              {autoRotate ? t.rotateOn : t.rotateOff}
            </button>
          </div>

          <div style={{ pointerEvents: "auto", background: "rgba(255, 255, 255, 0.85)", backdropFilter: "blur(4px)", padding: "0.35rem 0.75rem", borderRadius: "9999px", fontSize: "0.75rem", color: "#475569", fontWeight: "500" }}>
            {t.tip}
          </div>
        </div>
      </div>

      {/* Layer Selectors & Feature Specs */}
      <div style={{ padding: "1.25rem", borderTop: "1px solid #e2e8f0", background: "#ffffff" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem", justifyContent: "center" }}>
          {[
            { id: "all", label: t.all },
            { id: "top", label: "🌿 " + t.top.split(".")[1] },
            { id: "core", label: "💧 " + t.core.split(".")[1] },
            { id: "wings", label: "🦋 " + t.wings.split(".")[1] },
            { id: "bottom", label: "🍃 " + t.bottom.split(".")[1] },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveLayer(item.id)}
              style={{
                padding: "0.4rem 0.85rem",
                borderRadius: "0.5rem",
                border: activeLayer === item.id ? "2px solid #059669" : "1px solid #e2e8f0",
                background: activeLayer === item.id ? "#ecfdf5" : "#f8fafc",
                color: activeLayer === item.id ? "#065f46" : "#475569",
                fontSize: "0.8rem",
                fontWeight: activeLayer === item.id ? "700" : "500",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Selected Layer Info Card */}
        <div style={{ background: "#f8fafc", borderRadius: "0.75rem", padding: "1rem", border: "1px dashed #cbd5e1", textAlign: "left", fontSize: "0.88rem" }}>
          {activeLayer === "all" && (
            <div>
              <strong style={{ color: "#0f172a" }}>Tất cả các lớp: </strong>
              <span>Sản phẩm được thiết kế theo cấu trúc khí động học & sinh thái học với 5 lớp bảo vệ tối ưu, không chứa vi nhựa nhân tạo và 100% an toàn cho cơ thể.</span>
            </div>
          )}
          {activeLayer === "top" && (
            <div>
              <strong style={{ color: "#065f46" }}>{t.top}: </strong>
              <span>{t.topDesc}</span>
            </div>
          )}
          {activeLayer === "core" && (
            <div>
              <strong style={{ color: "#0284c7" }}>{t.core}: </strong>
              <span>{t.coreDesc}</span>
            </div>
          )}
          {activeLayer === "wings" && (
            <div>
              <strong style={{ color: "#475569" }}>{t.wings}: </strong>
              <span>{t.wingsDesc}</span>
            </div>
          )}
          {activeLayer === "bottom" && (
            <div>
              <strong style={{ color: "#166534" }}>{t.bottom}: </strong>
              <span>{t.bottomDesc}</span>
            </div>
          )}
          {activeLayer === "paper" && (
            <div>
              <strong style={{ color: "#ca8a04" }}>{t.paper}: </strong>
              <span>{t.paperDesc}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
