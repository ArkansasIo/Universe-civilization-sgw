import React from 'react';
import { Shield, Sparkles, Terminal } from 'lucide-react';

interface FooterProps {
  onNavigate?: (route: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer
      id="app-footer"
      className="border-t border-[#dedede] bg-white px-8 py-4 flex flex-col sm:flex-row items-center justify-between text-xs text-[#666666] shrink-0 gap-3"
    >
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-1.5 font-mono font-bold text-[#111111]">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>UNIVERSE CIVILIZATION: EMPIRE AT WARS</span>
        </div>
        <span className="text-[#cccccc]">|</span>
        <span className="font-mono text-[11px] text-[#777777]">
          VER: <strong className="text-[#111111]">v2.4.9-RELEASE</strong>
        </span>
        <span className="text-[#cccccc]">|</span>
        <span className="font-mono text-[11px] text-[#777777]">
          BUILD: <strong className="text-[#111111]">#9824-OG</strong>
        </span>
        <span className="text-[#cccccc]">|</span>
        <span className="font-mono text-[11px] text-[#777777]">
          UID: <strong className="text-[#111111]">UC-88942-X9</strong>
        </span>
      </div>

      <div className="flex items-center gap-6 font-medium">
        <span className="text-xs text-[#444444] font-semibold">
          Lead Developer: <strong className="text-[#111111] font-bold">Stephen</strong>
        </span>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('cron-jobs')}
            className="hover:text-[#111111] underline cursor-pointer text-[11px] font-mono"
          >
            Server Cron Matrix
          </button>
        )}
      </div>
    </footer>
  );
};
