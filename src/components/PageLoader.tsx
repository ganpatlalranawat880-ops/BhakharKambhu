import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_APPLE } from '../lib/motion';

interface InitialSplashProps {
  visible: boolean;
  logoUrl: string;
  artistName: string;
}

export const InitialSplash: React.FC<InitialSplashProps> = ({
  visible,
  logoUrl,
  artistName,
}) => (
  <AnimatePresence>
    {visible && (
      <motion.div
        role="status"
        aria-label={`Loading ${artistName}`}
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.02 }}
        transition={{ duration: 0.34, ease: EASE_APPLE }}
        className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center gap-6 px-6 will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_APPLE }}
          className="relative"
        >
          <img
            src={logoUrl}
            alt={artistName}
            className="w-16 h-16 object-contain"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.06, ease: EASE_APPLE }}
          className="text-center space-y-1"
        >
          <p className="font-display text-[17px] font-semibold tracking-tight text-[#1D1D1F]">
            {artistName}
          </p>
          <p className="text-[12px] text-[#6E6E73]">Loading official website</p>
        </motion.div>

        <div className="w-36 h-[2px] rounded-full bg-black/[0.07] overflow-hidden relative">
          <motion.div
            className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-[#007AFF]"
            initial={{ x: '-100%' }}
            animate={{ x: '220%' }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

interface RouteProgressBarProps {
  loading: boolean;
}

export const RouteProgressBar: React.FC<RouteProgressBarProps> = ({ loading }) => (
  <AnimatePresence>
    {loading && (
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{
          scaleX: { duration: 0.36, ease: EASE_APPLE },
          opacity: { duration: 0.2 },
        }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-[#007AFF] origin-left z-[90] pointer-events-none"
      />
    )}
  </AnimatePresence>
);
