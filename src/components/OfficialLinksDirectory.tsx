import React, { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { OFFICIAL_DIRECTORY_GROUPS } from '../data/defaultContent';
import { EASE_APPLE, SPRING_SNAPPY } from '../lib/motion';

interface OfficialLinksDirectoryProps {
  compact?: boolean;
}

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'music', label: 'Music & Lyrics' },
  { id: 'profiles', label: 'Profiles & IDs' },
] as const;

export const OfficialLinksDirectory: React.FC<OfficialLinksDirectoryProps> = ({
  compact = false,
}) => {
  const [activeGroup, setActiveGroup] = useState<'all' | 'music' | 'profiles'>('all');
  const indicatorId = useId();

  const groups =
    activeGroup === 'all'
      ? OFFICIAL_DIRECTORY_GROUPS
      : OFFICIAL_DIRECTORY_GROUPS.filter((g) => g.id === activeGroup);

  return (
    <div className={compact ? 'space-y-6' : 'mt-12 pt-10 border-t border-black/[0.07] space-y-7'}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display text-[17px] sm:text-[18px] font-semibold tracking-tight text-[#1D1D1F]">
            More Verified Profiles &amp; Databases
          </h3>
          <p className="text-[13px] text-[#6E6E73]">
            Streaming directories, lyrics credits, and official artist records across the web.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter verified links"
          className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F5F5F7] self-start sm:self-auto"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeGroup === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveGroup(tab.id)}
                className={`relative px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors duration-200 whitespace-nowrap ${
                  active ? 'text-[#1D1D1F]' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`links-tab-${indicatorId}`}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeGroup}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: EASE_APPLE }}
          className="space-y-6"
        >
          {groups.map((group) => (
            <div key={group.id} className="space-y-3">
              <p className="text-[12px] font-medium text-[#6E6E73]">{group.title}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {group.items.map((link) => (
                  <motion.a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileTap={{ scale: 0.985 }}
                    className="group bg-white rounded-xl px-4 py-3 border border-black/[0.07] hover:border-[#007AFF]/40 hover:bg-[#FBFBFD] hover:shadow-[0_10px_24px_-18px_rgba(0,122,255,0.28)] transition-[border-color,background-color,box-shadow] duration-200 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[#1D1D1F] group-hover:text-[#007AFF] transition-colors truncate">
                        {link.label}
                      </p>
                      <p className="text-[12px] text-[#6E6E73] truncate">{link.subtitle}</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#6E6E73]/60 group-hover:text-[#007AFF] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </motion.a>
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
