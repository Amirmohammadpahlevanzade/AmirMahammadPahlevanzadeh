
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

interface TopologyNode {
  id: string;
  label: string;
  x: number;
  y: number;
  tier: 'core' | 'distribution' | 'access';
}

interface TopologyEdge {
  id: string;
  from: string;
  to: string;
  accent: 'primary' | 'secondary';
  pulseDelay: number;
  pulseDuration: number;
}

const NODES: TopologyNode[] = [
  { id: 'core', label: 'Core Network', x: 240, y: 175, tier: 'core' },
  { id: 'security', label: 'Security', x: 112, y: 82, tier: 'distribution' },
  { id: 'virtualization', label: 'Virtualization', x: 368, y: 82, tier: 'distribution' },
  { id: 'switching', label: 'Infrastructure', x: 96, y: 268, tier: 'distribution' },
  { id: 'backup', label: 'Backup', x: 384, y: 268, tier: 'distribution' },
  { id: 'servers', label: 'Servers', x: 240, y: 42, tier: 'access' },
  { id: 'support', label: 'End Users', x: 240, y: 312, tier: 'access' },
];

const EDGES: TopologyEdge[] = [
  { id: 'e-core-sec', from: 'core', to: 'security', accent: 'primary', pulseDelay: 0.2, pulseDuration: 3.4 },
  { id: 'e-core-virt', from: 'core', to: 'virtualization', accent: 'primary', pulseDelay: 1.1, pulseDuration: 3.6 },
  { id: 'e-core-sw', from: 'core', to: 'switching', accent: 'secondary', pulseDelay: 0.6, pulseDuration: 3.8 },
  { id: 'e-core-bk', from: 'core', to: 'backup', accent: 'secondary', pulseDelay: 1.9, pulseDuration: 3.5 },
  { id: 'e-sec-srv', from: 'security', to: 'servers', accent: 'primary', pulseDelay: 1.5, pulseDuration: 4.0 },
  { id: 'e-virt-srv', from: 'virtualization', to: 'servers', accent: 'secondary', pulseDelay: 2.3, pulseDuration: 4.2 },
  { id: 'e-sw-sup', from: 'switching', to: 'support', accent: 'primary', pulseDelay: 0.9, pulseDuration: 3.9 },
  { id: 'e-bk-sup', from: 'backup', to: 'support', accent: 'secondary', pulseDelay: 2.6, pulseDuration: 4.1 },
  { id: 'e-virt-bk', from: 'virtualization', to: 'backup', accent: 'primary', pulseDelay: 1.4, pulseDuration: 4.4 },
  { id: 'e-sec-sw', from: 'security', to: 'switching', accent: 'secondary', pulseDelay: 2.8, pulseDuration: 4.5 },
];

const NODE_MAP = new Map<string, TopologyNode>(
  NODES.map((node) => [node.id, node])
);

interface TopologyGraphicProps {
  className?: string;
}

/**
 * Lightweight, architectural network topology diagram rendered in pure SVG + Motion.
 * Adapts automatically to light/dark CSS tokens and disables signal pulses when
 * prefers-reduced-motion is enabled.
 */
export function TopologyGraphic({ className }: TopologyGraphicProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-border bg-surface/75 p-4 backdrop-blur-xs sm:p-6',
        className
      )}
      role="img"
      aria-label="Network topology illustration connecting core network, infrastructure, security, virtualization, backup, servers, and end-user support nodes"
    >
      {/* Subtle architectural radial glow behind the core node */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-80"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, var(--primary-soft) 0%, transparent 62%)',
        }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 480 356"
        className="relative z-10 h-auto w-full select-none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Concentric subtle topology rings */}
        <circle
          cx="240"
          cy="175"
          r="76"
          stroke="var(--border-strong)"
          strokeWidth="1"
          strokeDasharray="3 5"
          opacity="0.7"
        />
        <circle
          cx="240"
          cy="175"
          r="142"
          stroke="var(--border)"
          strokeWidth="1"
          strokeDasharray="2 6"
          opacity="0.85"
        />

        {/* Connection lines + subtle packet travel pulses */}
        {EDGES.map((edge) => {
          const from = NODE_MAP.get(edge.from);
          const to = NODE_MAP.get(edge.to);
          if (!from || !to) return null;

          const strokeColor =
            edge.accent === 'primary' ? 'var(--primary)' : 'var(--secondary)';

          return (
            <g key={edge.id}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="var(--border-strong)"
                strokeWidth="1.25"
              />
              {!prefersReducedMotion && (
                <motion.circle
                  r="2.6"
                  fill={strokeColor}
                  initial={{ cx: from.x, cy: from.y, opacity: 0 }}
                  animate={{
                    cx: [from.x, to.x],
                    cy: [from.y, to.y],
                    opacity: [0, 0.9, 0.9, 0],
                  }}
                  transition={{
                    duration: edge.pulseDuration,
                    delay: edge.pulseDelay,
                    repeat: Infinity,
                    repeatDelay: 1.2,
                    ease: 'easeInOut',
                  }}
                />
              )}
            </g>
          );
        })}

        {/* Topology Nodes */}
        {NODES.map((node, index) => {
          const isCore = node.tier === 'core';
          const isDistribution = node.tier === 'distribution';
          const outerRadius = isCore ? 24 : isDistribution ? 16 : 12;
          const innerRadius = isCore ? 6 : isDistribution ? 4 : 3.2;

          // Position label thoughtfully above/below node to avoid line overlap
          const labelY =
            node.id === 'servers'
              ? node.y - 20
              : node.id === 'support'
                ? node.y + 26
                : node.y + outerRadius + 16;

          return (
            <motion.g
              key={node.id}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.4,
                delay: index * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{ transformOrigin: `${node.x}px ${node.y}px` }}
            >
              {/* Core halo ring */}
              {isCore && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={outerRadius + 9}
                  fill="var(--primary-soft)"
                  stroke="var(--primary)"
                  strokeWidth="1"
                  strokeOpacity="0.35"
                />
              )}

              {/* Node housing */}
              <circle
                cx={node.x}
                cy={node.y}
                r={outerRadius}
                fill="var(--surface)"
                stroke={isCore ? 'var(--primary)' : 'var(--border-strong)'}
                strokeWidth={isCore ? '1.75' : '1.25'}
              />

              {/* Inner node indicator */}
              <circle
                cx={node.x}
                cy={node.y}
                r={innerRadius}
                fill={
                  isCore
                    ? 'var(--primary)'
                    : isDistribution
                      ? 'var(--secondary)'
                      : 'var(--primary)'
                }
                opacity={isCore ? 1 : 0.85}
              />

              {/* Architectural node label */}
              <text
                x={node.x}
                y={labelY}
                textAnchor="middle"
                fill={isCore ? 'var(--foreground)' : 'var(--muted-foreground)'}
                fontSize={isCore ? '11.5' : '10.5'}
                fontWeight={isCore ? '600' : '500'}
                fontFamily="var(--font-mono)"
                letterSpacing="0.02em"
              >
                {node.label}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
