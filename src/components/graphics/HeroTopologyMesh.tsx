import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

interface MeshNode {
  id: string;
  x: number;
  y: number;
  r: number;
  accent: 'primary' | 'secondary';
  label?: string;
}

interface MeshEdge {
  id: string;
  d: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  ctrl: { x: number; y: number };
  accent: 'primary' | 'secondary';
  duration: number;
  delay: number;
}

const MESH_NODES: MeshNode[] = [
  { id: 'n-core', x: 545, y: 245, r: 4.5, accent: 'primary', label: 'CORE // L3' },
  { id: 'n-sec', x: 450, y: 145, r: 3.2, accent: 'secondary', label: 'SEC // FW' },
  { id: 'n-virt', x: 660, y: 122, r: 3.2, accent: 'primary', label: 'VIRT // HV' },
  { id: 'n-infra', x: 495, y: 455, r: 3.2, accent: 'primary', label: 'INFRA // SW' },
  { id: 'n-bk', x: 640, y: 505, r: 3.2, accent: 'secondary', label: 'B&R // VEEAM' },
  { id: 'n-edge', x: 320, y: 185, r: 2.5, accent: 'primary' },
];

const MESH_EDGES: MeshEdge[] = [
  {
    id: 'e-edge-sec',
    d: 'M 320 185 Q 380 150 450 145',
    from: { x: 320, y: 185 },
    ctrl: { x: 380, y: 150 },
    to: { x: 450, y: 145 },
    accent: 'primary',
    duration: 4.2,
    delay: 0.4,
  },
  {
    id: 'e-sec-core',
    d: 'M 450 145 Q 505 180 545 245',
    from: { x: 450, y: 145 },
    ctrl: { x: 505, y: 180 },
    to: { x: 545, y: 245 },
    accent: 'secondary',
    duration: 3.8,
    delay: 1.1,
  },
  {
    id: 'e-core-virt',
    d: 'M 545 245 Q 595 170 660 122',
    from: { x: 545, y: 245 },
    ctrl: { x: 595, y: 170 },
    to: { x: 660, y: 122 },
    accent: 'primary',
    duration: 3.6,
    delay: 0.8,
  },
  {
    id: 'e-core-infra',
    d: 'M 545 245 Q 505 345 495 455',
    from: { x: 545, y: 245 },
    ctrl: { x: 505, y: 345 },
    to: { x: 495, y: 455 },
    accent: 'primary',
    duration: 4.5,
    delay: 1.9,
  },
  {
    id: 'e-infra-bk',
    d: 'M 495 455 Q 565 495 640 505',
    from: { x: 495, y: 455 },
    ctrl: { x: 565, y: 495 },
    to: { x: 640, y: 505 },
    accent: 'secondary',
    duration: 4.1,
    delay: 2.5,
  },
];

interface HeroTopologyMeshProps {
  className?: string;
  mirrored?: boolean;
}

const VIEWBOX_WIDTH = 1200;

/**
 * Ambient architectural network topology layer designed for the dark editorial Hero stage.
 * Keeps facial framing unobstructed while connecting the typographic field to the portrait rim.
 */
export function HeroTopologyMesh({
  className,
  mirrored = false,
}: HeroTopologyMeshProps) {
  const prefersReducedMotion = useReducedMotion();
  const mx = (x: number) => (mirrored ? VIEWBOX_WIDTH - x : x);

  return (
    <svg
      viewBox="0 0 1200 680"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn('pointer-events-none select-none', className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Subtle architectural coordinate hairlines and concentric telemetry arcs */}
      <circle
        cx={mx(520)}
        cy="215"
        r="148"
        stroke="rgba(34, 211, 238, 0.14)"
        strokeWidth="1"
        strokeDasharray="3 7"
      />
      <circle
        cx={mx(520)}
        cy="215"
        r="275"
        stroke="rgba(148, 163, 184, 0.08)"
        strokeWidth="1"
        strokeDasharray="2 10"
      />
      <circle
        cx={mx(915)}
        cy="315"
        r="250"
        stroke="rgba(34, 211, 238, 0.09)"
        strokeWidth="1"
        strokeDasharray="4 12"
      />

      {/* Precision crosshair markers */}
      <g stroke="rgba(148, 163, 184, 0.22)" strokeWidth="1">
        <path d={`M ${mx(88)} 92 H ${mx(100)} M ${mx(94)} 86 V 98`} />
        <path d={`M ${mx(514)} 215 H ${mx(526)} M ${mx(520)} 209 V 221`} />
        <path d={`M ${mx(1110)} 112 H ${mx(1122)} M ${mx(1116)} 106 V 118`} />
      </g>

      {/* Curved routing vectors + traveling packet pulses */}
      {MESH_EDGES.map((edge) => {
        const pulseColor = edge.accent === 'primary' ? '#22d3ee' : '#818cf8';
        const fromX = mx(edge.from.x);
        const ctrlX = mx(edge.ctrl.x);
        const toX = mx(edge.to.x);
        const pathD = `M ${fromX} ${edge.from.y} Q ${ctrlX} ${edge.ctrl.y} ${toX} ${edge.to.y}`;
        const midX = 0.25 * fromX + 0.5 * ctrlX + 0.25 * toX;
        const midY = 0.25 * edge.from.y + 0.5 * edge.ctrl.y + 0.25 * edge.to.y;

        return (
          <g key={edge.id}>
            <path
              d={pathD}
              stroke="rgba(148, 163, 184, 0.16)"
              strokeWidth="1.15"
            />
            {!prefersReducedMotion && (
              <motion.circle
                r="2.4"
                fill={pulseColor}
                initial={{ cx: fromX, cy: edge.from.y, opacity: 0 }}
                animate={{
                  cx: [fromX, midX, toX],
                  cy: [edge.from.y, midY, edge.to.y],
                  opacity: [0, 0.85, 0.85, 0],
                }}
                transition={{
                  duration: edge.duration,
                  delay: edge.delay,
                  repeat: Infinity,
                  repeatDelay: 1.8,
                  ease: 'easeInOut',
                }}
              />
            )}
          </g>
        );
      })}

      {/* Architectural telemetry nodes */}
      {MESH_NODES.map((node) => {
        const stroke = node.accent === 'primary' ? '#22d3ee' : '#818cf8';
        const nodeX = mx(node.x);
        return (
          <g key={node.id}>
            <circle
              cx={nodeX}
              cy={node.y}
              r={node.r + 6}
              fill="rgba(6, 11, 20, 0.55)"
              stroke={stroke}
              strokeOpacity="0.28"
              strokeWidth="1"
            />
            <circle cx={nodeX} cy={node.y} r={node.r} fill={stroke} opacity="0.85" />
            {node.label && (
              <text
                x={mirrored ? nodeX - 12 : nodeX + 12}
                y={node.y + 3}
                textAnchor={mirrored ? 'end' : 'start'}
                direction="ltr"
                fill="rgba(148, 163, 184, 0.52)"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
                letterSpacing="0.08em"
              >
                {node.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
