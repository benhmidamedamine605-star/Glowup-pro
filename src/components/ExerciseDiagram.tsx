import React from 'react';
import { ExerciseItem } from '../data/programs';

export const ExerciseDiagram: React.FC<{ type: ExerciseItem['diagramType'] }> = ({ type }) => {
  const stroke = '#D4A853';
  const body = '#E2E8F0';
  const floor = 'rgba(255,255,255,0.16)';

  return (
    <svg viewBox="0 0 180 100" className="w-full h-24 rounded-xl bg-[#090C10] border border-white/[0.07]">
      <line x1="16" y1="84" x2="164" y2="84" stroke={floor} strokeWidth="2" strokeLinecap="round" />
      {type === 'pushup' && (
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="132" cy="40" r="6" stroke={stroke} strokeWidth="2.5" />
          <line x1="126" y1="45" x2="48" y2="70" stroke={body} strokeWidth="3.5" />
          <line x1="120" y1="47" x2="122" y2="83" stroke={body} strokeWidth="3" />
          <line x1="48" y1="70" x2="40" y2="83" stroke={body} strokeWidth="3" />
          <path d="M144 48 L144 74 M140 70 L144 75 L148 70" stroke={stroke} strokeWidth="1.8" />
        </g>
      )}
      {type === 'plank' && (
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="134" cy="46" r="6" stroke={stroke} strokeWidth="2.5" />
          <line x1="128" y1="51" x2="44" y2="62" stroke={body} strokeWidth="3.5" />
          <polyline points="122,52 122,82 138,82" stroke={body} strokeWidth="3" />
          <line x1="44" y1="62" x2="42" y2="83" stroke={body} strokeWidth="3" />
          <line x1="65" y1="42" x2="110" y2="42" stroke={stroke} strokeWidth="1.6" strokeDasharray="4 4" />
        </g>
      )}
      {type === 'squat' && (
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="96" cy="24" r="6" stroke={stroke} strokeWidth="2.5" />
          <line x1="94" y1="30" x2="80" y2="54" stroke={body} strokeWidth="3.5" />
          <polyline points="80,54 106,60 98,83" stroke={body} strokeWidth="3" />
          <line x1="92" y1="36" x2="120" y2="40" stroke={body} strokeWidth="2.8" />
          <path d="M62 42 L62 68 M58 64 L62 69 L66 64" stroke={stroke} strokeWidth="1.8" />
        </g>
      )}
      {type === 'lunge' && (
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="92" cy="22" r="6" stroke={stroke} strokeWidth="2.5" />
          <line x1="92" y1="28" x2="90" y2="54" stroke={body} strokeWidth="3.5" />
          <polyline points="90,54 116,58 116,83" stroke={body} strokeWidth="3" />
          <polyline points="90,54 66,68 48,83" stroke={body} strokeWidth="3" />
          <line x1="92" y1="35" x2="108" y2="44" stroke={body} strokeWidth="2.5" />
        </g>
      )}
      {type === 'pull' && (
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="132" cy="60" r="6" stroke={stroke} strokeWidth="2.5" />
          <path d="M126 64 Q90 80 46 66" stroke={body} strokeWidth="3.5" />
          <line x1="120" y1="64" x2="146" y2="52" stroke={body} strokeWidth="2.8" />
          <line x1="46" y1="66" x2="34" y2="58" stroke={body} strokeWidth="2.8" />
          <path d="M88 54 L88 38 M84 42 L88 37 L92 42" stroke={stroke} strokeWidth="1.8" />
        </g>
      )}
      {type === 'hiit' && (
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="90" cy="22" r="6" stroke={stroke} strokeWidth="2.5" />
          <line x1="90" y1="28" x2="90" y2="56" stroke={body} strokeWidth="3.5" />
          <line x1="90" y1="36" x2="66" y2="18" stroke={body} strokeWidth="2.8" />
          <line x1="90" y1="36" x2="114" y2="18" stroke={body} strokeWidth="2.8" />
          <line x1="90" y1="56" x2="70" y2="82" stroke={body} strokeWidth="3" />
          <line x1="90" y1="56" x2="110" y2="82" stroke={body} strokeWidth="3" />
          <path d="M132 34 L144 34 M134 42 L148 42" stroke={stroke} strokeWidth="1.8" />
        </g>
      )}
      {type === 'dip' && (
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <rect x="34" y="54" width="28" height="30" rx="2" stroke={floor} strokeWidth="2" />
          <circle cx="80" cy="30" r="6" stroke={stroke} strokeWidth="2.5" />
          <line x1="80" y1="36" x2="80" y2="62" stroke={body} strokeWidth="3.5" />
          <polyline points="80,40 58,48 56,54" stroke={body} strokeWidth="2.8" />
          <polyline points="80,62 112,62 126,83" stroke={body} strokeWidth="3" />
        </g>
      )}
      {type === 'crunch' && (
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="128" cy="58" r="6" stroke={stroke} strokeWidth="2.5" />
          <path d="M122 63 Q96 80 76 74" stroke={body} strokeWidth="3.5" />
          <polyline points="76,74 56,54 38,68" stroke={body} strokeWidth="3" />
          <line x1="118" y1="65" x2="100" y2="54" stroke={body} strokeWidth="2.5" />
          <path d="M74 42 Q88 34 102 42" stroke={stroke} strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
};
