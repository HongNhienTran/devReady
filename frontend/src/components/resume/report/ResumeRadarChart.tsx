import React, { useState } from 'react';
import { CvAnalysisResult } from '@/services/resumeService';

export interface RadarMetric {
  key: string;
  label: string;
  score: number; // 0 - 100
  color: string; // Tailwind / Hex color
  description: string;
  reason?: string;
}

export function buildCvRadarMetrics(report: CvAnalysisResult): RadarMetric[] {
  const hasSkillsScore = report?.skillsScore !== null && report?.skillsScore !== undefined;
  const overallScore = Math.min(100, Math.max(0, Math.round(Number(report?.overallScore) || 0)));
  const formatScore = Math.min(100, Math.max(0, Math.round(Number(report?.formatScore) || 85)));
  const skillsScore = hasSkillsScore ? Math.min(100, Math.max(0, Math.round(Number(report?.skillsScore)))) : null;
  const experienceScore = Math.min(100, Math.max(0, Math.round(Number(report?.experienceScore) || 78)));
  const impactScore = Math.min(100, Math.max(0, Math.round(Number(report?.impactScore) || 70)));

  const contentScore = Math.min(100, Math.max(0, Math.round(experienceScore * 0.5 + impactScore * 0.5)));
  const styleScore = Math.min(100, Math.max(0, Math.round(impactScore * 0.55 + overallScore * 0.45)));
  const sectionsScore = Math.min(100, Math.max(0, Math.round(formatScore * 0.45 + 50)));

  const list: RadarMetric[] = [
    {
      key: 'content',
      label: 'Nội dung',
      score: contentScore,
      color: '#2563EB',
      description: 'Động từ hành động & số liệu kết quả đo lường',
    },
    {
      key: 'format',
      label: 'Định dạng',
      score: formatScore,
      color: '#F97316',
      description: 'Bố cục, font chữ & độ dài trang chuẩn ATS',
    },
    {
      key: 'style',
      label: 'Phong cách',
      score: styleScore,
      color: '#6366F1',
      description: 'Văn phong chuyên nghiệp, chuẩn mực Google XYZ',
    },
    {
      key: 'sections',
      label: 'Các mục',
      score: sectionsScore,
      color: '#EF4444',
      description: 'Độ đầy đủ của 5 phân mục cốt lõi HR Standards',
    },
  ];

  if (hasSkillsScore && skillsScore !== null) {
    list.push({
      key: 'skills',
      label: 'Kỹ năng',
      score: skillsScore,
      color: '#06B6D4',
      description: 'Độ tương thích từ khóa công nghệ với JD vị trí',
    });
  }

  return list;
}

interface ResumeRadarChartProps {
  metrics: RadarMetric[];
  size?: number;
  className?: string;
  hoveredIndex?: number | null;
  onHoverIndexChange?: (index: number | null) => void;
}

export const ResumeRadarChart: React.FC<ResumeRadarChartProps> = ({
  metrics,
  size = 360,
  className = '',
  hoveredIndex: externalHoveredIndex,
  onHoverIndexChange,
}) => {
  const [internalHoveredIndex, setInternalHoveredIndex] = useState<number | null>(null);
  const hoveredIndex = externalHoveredIndex !== undefined ? externalHoveredIndex : internalHoveredIndex;

  const setHoveredIndex = (idx: number | null) => {
    setInternalHoveredIndex(idx);
    onHoverIndexChange?.(idx);
  };

  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.34; // Radius of outer pentagon

  const numAxes = metrics.length;
  // Bắt đầu từ đỉnh trên cùng: -90 độ (-PI / 2)
  const angleStep = (2 * Math.PI) / numAxes;

  // Tính tọa độ cho 5 vòng ngũ giác đồng tâm (20%, 40%, 60%, 80%, 100%)
  const levels = [0.2, 0.4, 0.6, 0.8, 1.0];

  const getPentagonPoints = (level: number) => {
    return Array.from({ length: numAxes })
      .map((_, i) => {
        const angle = -Math.PI / 2 + i * angleStep;
        const x = cx + maxR * level * Math.cos(angle);
        const y = cy + maxR * level * Math.sin(angle);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  // Tính tọa độ dữ liệu thực tế
  const dataPoints = metrics
    .map((m, i) => {
      const angle = -Math.PI / 2 + i * angleStep;
      const normalizedScore = Math.min(100, Math.max(10, m.score)) / 100;
      const x = cx + maxR * normalizedScore * Math.cos(angle);
      const y = cy + maxR * normalizedScore * Math.sin(angle);
      return { x, y, score: m.score, label: m.label, color: m.color, desc: m.description };
    });

  const dataPolygonString = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  // Tọa độ các đỉnh ngoài cùng cho nhãn và icon màu
  const labelPositions = metrics.map((m, i) => {
    const angle = -Math.PI / 2 + i * angleStep;
    const labelR = maxR + (size <= 180 ? 14 : size <= 240 ? 20 : 28);
    const x = cx + labelR * Math.cos(angle);
    const y = cy + labelR * Math.sin(angle);

    // Căn chỉnh chữ tùy thuộc vào góc linh hoạt theo số trục (4 hoặc 5 trục)
    let textAnchor: 'middle' | 'start' | 'end' = 'middle';
    let dy = 0;

    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    if (cos > 0.25) {
      textAnchor = 'start';
    } else if (cos < -0.25) {
      textAnchor = 'end';
    } else {
      textAnchor = 'middle';
    }

    if (sin < -0.25) {
      dy = -10;
    } else if (sin > 0.25) {
      dy = 14;
    } else {
      dy = 4;
    }

    return { x, y, textAnchor, dy, ...m };
  });

  return (
    <div className={`relative flex flex-col items-center justify-center select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        {/* 1. Các đường ngũ giác đồng tâm (Concentric Grid) */}
        {levels.map((level, idx) => (
          <polygon
            key={idx}
            points={getPentagonPoints(level)}
            fill={idx === levels.length - 1 ? 'none' : 'none'}
            className="stroke-slate-200 dark:stroke-slate-700/80 transition-colors"
            strokeWidth={idx === levels.length - 1 ? '1.5' : '1'}
          />
        ))}

        {/* 2. 5 Trục xuyên tâm từ tâm ra các đỉnh */}
        {Array.from({ length: numAxes }).map((_, i) => {
          const angle = -Math.PI / 2 + i * angleStep;
          const x2 = cx + maxR * Math.cos(angle);
          const y2 = cy + maxR * Math.sin(angle);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={x2}
              y2={y2}
              className="stroke-slate-200 dark:stroke-slate-700/80"
              strokeWidth="1"
            />
          );
        })}

        {/* 3. Đa giác biểu diễn vùng điểm dữ liệu (Emerald Area Fill & Stroke) */}
        <polygon
          points={dataPolygonString}
          className="fill-emerald-500/20 dark:fill-emerald-400/25 stroke-emerald-500 dark:stroke-emerald-400 transition-all duration-700"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* 4. Các điểm nút dữ liệu (Data Dots) */}
        {dataPoints.map((p, idx) => {
          const isHovered = hoveredIndex === idx;
          return (
            <g
              key={idx}
              className="cursor-pointer transition-transform duration-200"
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 7 : 5}
                className="fill-emerald-500 dark:fill-emerald-400 stroke-white dark:stroke-slate-900 transition-all duration-200"
                strokeWidth={isHovered ? 3 : 2}
              />
              {/* Vòng hào quang khi hover */}
              {isHovered && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="12"
                  className="fill-emerald-500/20 animate-ping"
                />
              )}
            </g>
          );
        })}

        {/* 5. Nhãn và ô vuông màu tại 5 đỉnh */}
        {labelPositions.map((pos, idx) => {
          const isHovered = hoveredIndex === idx;
          const outerAngle = -Math.PI / 2 + idx * angleStep;
          const outerX = cx + maxR * Math.cos(outerAngle);
          const outerY = cy + maxR * Math.sin(outerAngle);

          return (
            <g
              key={pos.key}
              className="cursor-pointer transition-opacity"
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Ô vuông màu ở vị trí khớp với ảnh mẫu */}
              <rect
                x={outerX - 5}
                y={outerY - 5}
                width="10"
                height="10"
                rx="2"
                fill={pos.color}
                className="transition-transform duration-200"
                style={{
                  transform: isHovered ? 'scale(1.25)' : 'scale(1)',
                  transformOrigin: `${outerX}px ${outerY}px`,
                }}
              />

              {/* Text nhãn tiêu chí */}
              <text
                x={pos.x}
                y={pos.y + pos.dy}
                textAnchor={pos.textAnchor}
                className={`${size <= 180 ? 'text-[10px]' : 'text-xs'} font-semibold transition-colors duration-200 ${
                  isHovered
                    ? 'fill-slate-900 dark:fill-white font-bold'
                    : 'fill-slate-600 dark:fill-slate-300'
                }`}
              >
                {pos.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
