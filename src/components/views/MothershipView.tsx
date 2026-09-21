import React, { useState } from 'react';
import { Compass, Shield, Zap, Crosshair, ArrowRight, CheckCircle2 } from 'lucide-react';
import { sound } from '../../sound';
import { MothershipModule, PlayerResources } from '../../types';

interface MothershipViewProps {
  resources: PlayerResources;
  modules: MothershipModule[];
  onUpgradeModule: (key: string) => { success: boolean; message: string };
  onExploreSector: () => { success: boolean; message: string; reward?: number };
}

export const MothershipView: React.FC<MothershipViewProps> = ({
  resources,
  modules,
  onUpgradeModule,
  onExploreSector,
}) => {
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [exploreLog, setExploreLog] = useState<string | null>(null);

  const handleUpgrade = (key: string) => {
    const res = onUpgradeModule(key);
    if (res.success) {
      sound.play('research');
      setFeedback({ type: 'success', text: res.message });
    } else {
      sound.play('warning');
      setFeedback({ type: 'error', text: res.message });
    }
  };

  const handleExplore = () => {
    const res = onExploreSector();
    if (res.success) {
      sound.play('success');
      setExploreLog(res.message);
      setFeedback({ type: 'success', text: res.message });
    } else {
      sound.play('warning');
      setFeedback({ type: 'error', text: res.message });
    }
  };

  return (
    <div id="mothership-view" className="space-y-6">
      <div className="border border-[#dedede] bg-white p-6">
        <div className="text-[9px] font-bold text-[#777777] tracking-[1.5px] uppercase mb-1">
          CAPITAL VESSEL COMMAND · FLAGSHIP SYSTEMS
        </div>
        <h2 className="text-2xl font-bold text-[#111111]">Mothership & Exploration</h2>
        <p className="text-sm text-[#666666] mt-1 max-w-2xl leading-relaxed">
          Your civilization's supreme capital dreadnought. Upgrading modular systems boosts fleet strike
          volleys, enhances defense shields, and unlocks deep-space long-range exploration.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-4 border text-xs font-semibold flex justify-between items-center ${
            feedback.type === 'success'
              ? 'bg-[#fafafa] border-[#111111] text-[#111111] border-l-4'
              : 'bg-[#fff5f5] border-[#dc2626] text-[#dc2626] border-l-4'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Exploration Banner */}
      <div className="border border-[#dedede] bg-[#fafafa] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-[#777777] uppercase tracking-wider">
            Subspace Hyperdrive Recon
          </span>
          <h3 className="text-lg font-bold text-[#111111] mt-0.5">
            Deep-Space Uncharted Sector Exploration
          </h3>
          <p className="text-xs text-[#666666] mt-1">
            Dispatch your flagship into the unknown void (costs 1 Attack Turn) to salvage ancient derelicts
            or uncover rich Naquadah deposits.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExplore}
          disabled={resources.attackTurns < 1}
          className="px-5 py-2.5 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#333333] transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-2 shrink-0"
        >
          <Compass size={14} />
          <span>Launch Sector Recon (1 Turn) →</span>
        </button>
      </div>

      {/* Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map((mod) => {
          const cost = Math.round(mod.baseCost * Math.pow(1.3, mod.level));
          const canAfford = resources.naquadah >= cost;

          return (
            <div key={mod.key} className="border border-[#dedede] bg-white p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-3 mb-3">
                  <h3 className="text-sm font-bold text-[#111111]">{mod.name}</h3>
                  <span className="px-2 py-0.5 bg-[#111111] text-white font-mono text-xs font-bold">
                    Lv {mod.level}
                  </span>
                </div>

                <p className="text-xs font-medium text-[#444444] mb-3">{mod.benefit}</p>
              </div>

              <div className="border-t border-[#eeeeee] pt-3 flex items-center justify-between">
                <span className="text-xs font-mono text-[#666666]">
                  {cost.toLocaleString()} Naquadah
                </span>
                <button
                  type="button"
                  onClick={() => handleUpgrade(mod.key)}
                  disabled={!canAfford}
                  className="px-3.5 py-1.5 bg-[#111111] text-white text-xs font-bold uppercase hover:bg-[#333333] transition-colors disabled:opacity-50"
                >
                  Upgrade Module →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
