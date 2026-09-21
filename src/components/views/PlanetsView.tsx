import React, { useState } from 'react';
import { Globe, Shield, Zap, ArrowUpRight } from 'lucide-react';
import { sound } from '../../sound';
import { PlanetColony, PlayerResources } from '../../types';

interface PlanetsViewProps {
  resources: PlayerResources;
  planets: PlanetColony[];
  onUpgradePlanet: (planetId: string) => { success: boolean; message: string };
}

export const PlanetsView: React.FC<PlanetsViewProps> = ({
  resources,
  planets,
  onUpgradePlanet,
}) => {
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleUpgrade = (planetId: string) => {
    const res = onUpgradePlanet(planetId);
    if (res.success) {
      sound.play('research');
      setNotice({ type: 'success', text: res.message });
    } else {
      sound.play('warning');
      setNotice({ type: 'error', text: res.message });
    }
  };

  return (
    <div id="planets-view" className="space-y-6">
      <div className="border border-[#dedede] bg-white p-6">
        <div className="text-[9px] font-bold text-[#777777] tracking-[1.5px] uppercase mb-1">
          CELESTIAL DOMINION · COLONIAL REGISTRY
        </div>
        <h2 className="text-2xl font-bold text-[#111111]">Planetary Worlds & Colonies</h2>
        <p className="text-sm text-[#666666] mt-1 max-w-2xl leading-relaxed">
          Sovereign worlds linked to your stargate nexus. Each established colony provides raw resource
          extraction bonuses and houses massive orbital defense cannon batteries to repel invaders.
        </p>
      </div>

      {notice && (
        <div
          className={`p-4 border text-xs font-semibold flex justify-between items-center ${
            notice.type === 'success'
              ? 'bg-[#fafafa] border-[#111111] text-[#111111] border-l-4'
              : 'bg-[#fff5f5] border-[#dc2626] text-[#dc2626] border-l-4'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Colonies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {planets.map((planet) => {
          const upgradeCost = planet.level * 35000 + 20000;
          const canAfford = resources.naquadah >= upgradeCost;

          return (
            <div key={planet.id} className="border border-[#dedede] bg-white p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-3 mb-3">
                  <div>
                    <span className="text-[10px] font-mono text-[#777777] block">
                      Coord: {planet.coordinate}
                    </span>
                    <h3 className="text-base font-bold text-[#111111] mt-0.5">{planet.name}</h3>
                  </div>
                  <span className="px-2 py-1 bg-[#111111] text-white font-mono text-xs font-bold">
                    Tier {planet.level}
                  </span>
                </div>

                <div className="text-xs space-y-2 mb-4">
                  <div className="flex justify-between text-[#666666]">
                    <span>Biome Classification:</span>
                    <b className="text-[#111111]">{planet.biome}</b>
                  </div>
                  <div className="flex justify-between text-[#666666]">
                    <span>Planetary Income:</span>
                    <b className="font-mono text-[#111111]">+{planet.incomeBonus.toLocaleString()} NQ/turn</b>
                  </div>
                  <div className="flex justify-between text-[#666666]">
                    <span>Orbital Defense Rating:</span>
                    <b className="font-mono text-[#111111]">+{planet.defenseBonus.toLocaleString()} pts</b>
                  </div>
                  <div className="flex justify-between text-[#666666]">
                    <span>Lunar Outpost:</span>
                    <b className="text-[#111111]">{planet.moonName} (Gate Lv {planet.jumpGateLevel})</b>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#eeeeee] pt-3 flex items-center justify-between">
                <span className="text-xs text-[#666666]">
                  Upgrade:{' '}
                  <b className="font-mono text-[#111111]">{upgradeCost.toLocaleString()} NQ</b>
                </span>
                <button
                  type="button"
                  onClick={() => handleUpgrade(planet.id)}
                  disabled={!canAfford}
                  className="px-3.5 py-1.5 bg-[#111111] text-white text-xs font-bold uppercase hover:bg-[#333333] transition-colors disabled:opacity-50"
                >
                  Fortify World →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
