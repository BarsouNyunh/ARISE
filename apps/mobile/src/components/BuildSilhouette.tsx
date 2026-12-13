import React from 'react';
import Svg, { Circle, Path, Line } from 'react-native-svg';
import type { BuildType } from '../types';

interface Props {
  build: BuildType;
  active?: boolean;
  size?: number;
}

const PROPORTIONS: Record<
  BuildType,
  { shoulderX: number; waistX: number; armW: number; legW: number; color: string }
> = {
  warrior: { shoulderX: 28, waistX: 13, armW: 7, legW: 8, color: '#38BDF8' },
  assassin: { shoulderX: 23, waistX: 10, armW: 5, legW: 6, color: '#8B5CF6' },
  tank: { shoulderX: 34, waistX: 19, armW: 10, legW: 11, color: '#F59E0B' },
  endurance: { shoulderX: 22, waistX: 11, armW: 5, legW: 7, color: '#10B981' },
};

export function BuildSilhouette({ build, active, size = 68 }: Props) {
  const p = PROPORTIONS[build];
  const stroke = active ? p.color : '#64748B';
  const fill = active ? `${p.color}26` : 'rgba(100,116,139,0.12)';
  const cx = 50;

  // Torso polygon: shoulders -> chest/waist -> hips
  const torsoPath = `
    M ${cx - p.shoulderX} 30
    L ${cx + p.shoulderX} 30
    L ${cx + p.waistX} 58
    L ${cx + p.waistX + 2} 66
    L ${cx - p.waistX - 2} 66
    L ${cx - p.waistX} 58
    Z
  `;

  return (
    <Svg width={size} height={size} viewBox="0 0 100 110">
      {/* Head */}
      <Circle cx={cx} cy={16} r={9} fill={fill} stroke={stroke} strokeWidth={2.2} />
      {/* Torso (V-taper / bulk) */}
      <Path d={torsoPath} fill={fill} stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
      {/* Left & Right Arms */}
      <Line
        x1={cx - p.shoulderX - 2}
        y1={32}
        x2={cx - p.shoulderX - 8}
        y2={62}
        stroke={stroke}
        strokeWidth={p.armW}
        strokeLinecap="round"
      />
      <Line
        x1={cx + p.shoulderX + 2}
        y1={32}
        x2={cx + p.shoulderX + 8}
        y2={62}
        stroke={stroke}
        strokeWidth={p.armW}
        strokeLinecap="round"
      />
      {/* Left & Right Legs */}
      <Line
        x1={cx - p.waistX + 2}
        y1={68}
        x2={cx - p.waistX - 2}
        y2={102}
        stroke={stroke}
        strokeWidth={p.legW}
        strokeLinecap="round"
      />
      <Line
        x1={cx + p.waistX - 2}
        y1={68}
        x2={cx + p.waistX + 2}
        y2={102}
        stroke={stroke}
        strokeWidth={p.legW}
        strokeLinecap="round"
      />
    </Svg>
  );
}
