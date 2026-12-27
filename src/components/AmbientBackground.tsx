import React from 'react';

/**
 * Pure GPU-composited ambient light background.
 * Uses ultra-soft multi-stop radial gradients instead of CSS blur-3xl
 * to eliminate GPU repaint stutter, banding, and mobile frame drops.
 */
export const AmbientBackground: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-white contain-strict"
  >
    <div className="ambient-dots absolute inset-0 opacity-45" />
    <div
      className="ambient-orb-1 absolute -top-[28%] -left-[16%] w-[72vw] max-w-[960px] aspect-square rounded-full"
      style={{
        background:
          'radial-gradient(circle at center, rgba(0,122,255,0.085) 0%, rgba(0,122,255,0.038) 28%, rgba(0,122,255,0.012) 52%, transparent 70%)',
      }}
    />
    <div
      className="ambient-orb-2 absolute top-[22%] -right-[20%] w-[68vw] max-w-[900px] aspect-square rounded-full"
      style={{
        background:
          'radial-gradient(circle at center, rgba(88,166,255,0.085) 0%, rgba(191,219,254,0.045) 30%, rgba(191,219,254,0.012) 55%, transparent 72%)',
      }}
    />
    <div
      className="ambient-orb-3 absolute -bottom-[30%] left-[12%] w-[70vw] max-w-[940px] aspect-square rounded-full"
      style={{
        background:
          'radial-gradient(circle at center, rgba(0,122,255,0.065) 0%, rgba(226,232,240,0.16) 32%, rgba(241,245,249,0.04) 55%, transparent 72%)',
      }}
    />
  </div>
);
