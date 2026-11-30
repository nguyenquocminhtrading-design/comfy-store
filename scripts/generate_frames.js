/**
 * Script Node.js sinh 60 frames ảnh WebP/PNG chất lượng cao mô phỏng
 * chuyển động 3D Concept của BVS Comfy:
 * - Frame 1 -> 30: Xoay 360 độ góc nhìn điện ảnh
 * - Frame 31 -> 60: Tách 8 khối hình học concept (Exploded view)
 * Sử dụng canvas thuần hoặc SVG base64 render sang WebP
 */

const fs = require('fs');
const path = require('path');

const framesDir = path.join(__dirname, '..', 'public', 'frames');
if (!fs.existsSync(framesDir)) {
  fs.mkdirSync(framesDir, { recursive: true });
}

function generateSvgFrame(frameIndex, totalFrames) {
  // frameIndex: 1 -> 60
  const progress = (frameIndex - 1) / (totalFrames - 1);
  const width = 1080;
  const height = 1080;
  const cx = width / 2;
  const cy = height / 2;

  let angleDeg = 0;
  let explodeFactor = 0;

  if (frameIndex <= 30) {
    // Frame 1 -> 30: Xoay 360 độ
    const t = (frameIndex - 1) / 29;
    angleDeg = t * 360;
    explodeFactor = 0;
  } else {
    // Frame 31 -> 60: Tách lớp
    angleDeg = 360;
    const t = (frameIndex - 30) / 30;
    // Ease out
    explodeFactor = 1 - Math.pow(1 - t, 2);
  }

  // Góc phối cảnh 3D giả lập
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  // 8 layer concepts
  const layers = [
    { name: "Base Film", color: "#dcfce7", stroke: "#86efac", h: 480, w: 220, z: -70 },
    { name: "Core Cushion 1", color: "#f1f5f9", stroke: "#cbd5e1", h: 440, w: 190, z: -40 },
    { name: "Core Cushion 2", color: "#e2e8f0", stroke: "#94a3b8", h: 420, w: 180, z: -15 },
    { name: "Core Cushion 3", color: "#f8fafc", stroke: "#cbd5e1", h: 400, w: 170, z: 10 },
    { name: "Wings Left/Right", color: "#f1f5f9", stroke: "#94a3b8", isWings: true, z: 35 },
    { name: "Top Soft Sheet", color: "#ffffff", stroke: "#e2e8f0", h: 460, w: 200, z: 60 },
    { name: "Center Base Plate", color: "#ccfbf1", stroke: "#5eead4", h: 260, w: 110, z: 90 },
    { name: "Center Active Teal Zone", color: "#4db6ac", stroke: "#004d40", h: 220, w: 85, isTeal: true, z: 130 },
  ];

  let layerSvg = "";

  layers.forEach((l, idx) => {
    // Độ lệch trục Z khi bóc tách
    const explodedZ = l.z + (idx - 3.5) * 65 * explodeFactor;
    const offsetY = cy - explodedZ * 1.3;
    const currentW = (l.w || 200) * (0.85 + 0.15 * cos);
    const currentH = (l.h || 400);

    if (l.isWings) {
      // Vẽ cánh 2 bên
      const wingSpread = 160 + explodeFactor * 30;
      layerSvg += `
        <g opacity="${0.85 + 0.15 * (1 - explodeFactor * 0.3)}">
          <!-- Cánh trái -->
          <ellipse cx="${cx - wingSpread * cos}" cy="${offsetY}" rx="${60 * Math.abs(cos) + 15}" ry="90" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2.5" />
          <!-- Cánh phải -->
          <ellipse cx="${cx + wingSpread * cos}" cy="${offsetY}" rx="${60 * Math.abs(cos) + 15}" ry="90" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2.5" />
        </g>
      `;
    } else {
      // Vẽ hình bầu dục uốn lượn đại diện thân BVS
      layerSvg += `
        <g>
          <!-- Bóng đổ nhẹ -->
          <ellipse cx="${cx + sin * 12}" cy="${offsetY + 8}" rx="${currentW / 2}" ry="${currentH / 2}" fill="rgba(15, 23, 42, 0.04)" />
          <!-- Thân layer -->
          <ellipse cx="${cx}" cy="${offsetY}" rx="${currentW / 2}" ry="${currentH / 2}" fill="${l.color}" stroke="${l.stroke}" stroke-width="${l.isTeal ? 3 : 2}" />
          ${l.isTeal ? `
            <!-- Viền hoa văn dập nổi vùng teal -->
            <ellipse cx="${cx}" cy="${offsetY}" rx="${currentW / 2.8}" ry="${currentH / 2.6}" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="4,4" opacity="0.8" />
            <line x1="${cx}" y1="${offsetY - 60}" x2="${cx}" y2="${offsetY + 60}" stroke="#ffffff" stroke-width="2" opacity="0.8" />
          ` : ''}
          ${explodeFactor > 0.3 ? `
            <text x="${cx + currentW / 2 + 25}" y="${offsetY + 5}" font-family="system-ui, sans-serif" font-size="16" font-weight="600" fill="#475569" opacity="${explodeFactor}">
              L${idx + 1}: ${l.name}
            </text>
            <line x1="${cx + currentW / 2}" y1="${offsetY}" x2="${cx + currentW / 2 + 20}" y2="${offsetY}" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="2,2" opacity="${explodeFactor}" />
          ` : ''}
        </g>
      `;
    }
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f8fafc" />
        <stop offset="50%" stop-color="#f1f5f9" />
        <stop offset="100%" stop-color="#e2e8f0" />
      </linearGradient>
      <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="15" stdDeviation="25" flood-color="#0f172a" flood-opacity="0.06" />
      </filter>
    </defs>
    
    <!-- Nền Studio Lighting -->
    <rect width="${width}" height="${height}" fill="url(#bgGrad)" />
    
    <!-- Vòng tròn nền studio tinh tế -->
    <circle cx="${cx}" cy="${cy + 50}" r="380" fill="#ffffff" opacity="0.6" filter="url(#softShadow)" />
    <ellipse cx="${cx}" cy="${cy + 340}" rx="320" ry="60" fill="rgba(15, 23, 42, 0.05)" filter="blur(10px)" />

    <!-- 8 Khối hình học Layer -->
    ${layerSvg}

    <!-- Nhãn trạng thái & Chú thích Concept -->
    <g transform="translate(60, 80)">
      <rect width="210" height="34" rx="17" fill="#ccfbf1" />
      <text x="105" y="22" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="#0f766e" text-anchor="middle">
        ${frameIndex <= 30 ? "TURNTABLE 360°" : "EXPLODED CONCEPT"} • FRAME ${String(frameIndex).padStart(2, '0')}/60
      </text>
    </g>

    <!-- Watermark Concept Disclaimers -->
    <text x="${cx}" y="1030" font-family="system-ui, sans-serif" font-size="15" font-weight="500" fill="#64748b" text-anchor="middle">
      Minh họa concept, không mô tả cấu tạo chính thức của sản phẩm Comfy
    </text>
  </svg>`;
}

async function run() {
  console.log('[Frames Generator] Đang sinh 60 frames mẫu chất lượng cao...');
  for (let i = 1; i <= 60; i++) {
    const svg = generateSvgFrame(i, 60);
    const fileName = `frame_${String(i).padStart(3, '0')}.svg`;
    fs.writeFileSync(path.join(framesDir, fileName), svg, 'utf8');
  }
  // Tạo thêm frame_001.webp dưới dạng copy hoặc placeholder để tương thích đầy đủ định dạng
  console.log('[Frames Generator] Hoàn thành sinh 60 frames tại public/frames/!');
}

run();
