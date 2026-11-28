import React from 'react';
import { ActivityVoteLog } from '../types';
import { MapPin } from 'lucide-react';

interface LiveActivityFeedProps {
  logs: ActivityVoteLog[];
}

export const LiveActivityFeed: React.FC<LiveActivityFeedProps> = ({ logs }) => {
  if (!logs || logs.length === 0) {
    return null;
  }

  return (
    <div className="py-3 px-4 bg-black/90 border-y border-red-950/60 backdrop-blur-sm overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        {/* Flag Ticker Title */}
        <div className="flex items-center gap-2 shrink-0 pr-3 border-r border-zinc-800 text-xs font-bold text-neutral-300">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600"></span>
          </span>
          <span className="uppercase tracking-wider text-[11px] text-red-400 font-extrabold">Votime Live:</span>
        </div>

        {/* Scrollable Logs */}
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar text-xs text-neutral-300 py-1">
          {logs.map((log) => (
            <div key={log.id} className="flex items-center gap-2 shrink-0">
              <span className="text-neutral-500">Qytetar nga</span>
              <span className="inline-flex items-center gap-1 font-semibold text-red-300">
                <MapPin className="w-3 h-3 text-red-500" />
                {log.city}
              </span>
              <span className="text-neutral-500">votoi për</span>
              <span className="font-bold text-white underline decoration-red-600/50">
                {log.candidateName}
              </span>
              <span className="text-[11px] text-neutral-500 font-mono">({log.timeAgo})</span>
              <span className="text-zinc-800">•</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
