import { useMemo } from "react";
import { motion } from "framer-motion";
import { SEGMENTS, RAMP } from "./data";

interface WheelProps {
  rotation: number;
  isSpinning: boolean;
}

const SIZE = 320;
const CENTER = SIZE / 2;
const RADIUS = 145;

export default function Wheel({ rotation, isSpinning }: WheelProps) {
  const paths = useMemo(() => {
    const n = SEGMENTS.length;
    const segAngle = 360 / n;
    return SEGMENTS.map((seg, i) => {
      const startDeg = i * segAngle - 90;
      const endDeg = (i + 1) * segAngle - 90;
      const sa = (startDeg * Math.PI) / 180;
      const ea = (endDeg * Math.PI) / 180;
      const x1 = CENTER + RADIUS * Math.cos(sa);
      const y1 = CENTER + RADIUS * Math.sin(sa);
      const x2 = CENTER + RADIUS * Math.cos(ea);
      const y2 = CENTER + RADIUS * Math.sin(ea);
      const labelDeg = startDeg + segAngle / 2;
      const labelRad = (labelDeg * Math.PI) / 180;
      const labelR = RADIUS * 0.7;
      const lx = CENTER + labelR * Math.cos(labelRad);
      const ly = CENTER + labelR * Math.sin(labelRad);
      return {
        idx: i,
        d: `M ${CENTER} ${CENTER} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${RADIUS} ${RADIUS} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`,
        fill: RAMP[seg.color].fill,
        text: RAMP[seg.color].text,
        label: seg.label,
        labelX: lx,
        labelY: ly,
        labelRotate: labelDeg + 90,
        fontSize: seg.label.length > 4 ? 11 : 14,
      };
    });
  }, []);

  return (
    <div className="relative mx-auto" style={{ width: SIZE, height: SIZE + 30 }}>
      {/* Pointer */}
      <div
        aria-hidden
        className="absolute left-1/2 top-2 -translate-x-1/2 z-10"
        style={{
          width: 0,
          height: 0,
          borderLeft: "14px solid transparent",
          borderRight: "14px solid transparent",
          borderTop: "22px solid rgb(var(--color-accent))",
          filter: "drop-shadow(0 0 8px rgb(var(--color-accent) / 0.6))",
        }}
      />

      <motion.svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width={SIZE}
        height={SIZE}
        style={{ marginTop: 22, transformOrigin: "50% 50%" }}
        animate={{ rotate: rotation }}
        transition={{
          duration: isSpinning ? 4 : 0,
          ease: [0.17, 0.67, 0.21, 0.99],
        }}
      >
        {/* outer ring */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS + 4}
          fill="rgb(var(--color-bg-elevated))"
          stroke="rgb(var(--color-accent))"
          strokeWidth={2}
        />
        {paths.map((p) => (
          <g key={p.idx}>
            <path d={p.d} fill={p.fill} stroke="#0F1530" strokeWidth={1.5} />
            <text
              x={p.labelX}
              y={p.labelY}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={p.fontSize}
              fontWeight={600}
              fill={p.text}
              transform={`rotate(${p.labelRotate} ${p.labelX} ${p.labelY})`}
            >
              {p.label}
            </text>
          </g>
        ))}
        {/* hub */}
        <circle cx={CENTER} cy={CENTER} r={22} fill="#0F1530" />
        <circle cx={CENTER} cy={CENTER} r={7} fill="rgb(var(--color-accent))" />
      </motion.svg>
    </div>
  );
}
