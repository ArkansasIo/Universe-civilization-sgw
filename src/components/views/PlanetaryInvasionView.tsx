import React, { useState } from 'react';
import { Shield, Swords, Users, Cpu, ArrowUpRight, CheckCircle2, Globe, Flame } from 'lucide-react';
import { sound } from '../../sound';
import { PlayerResources } from '../../types';

interface ColonyTarget {
  id: string;
  name: string;
  galaxy: string;
  defenderStrength: number;
  populationGarrison: number;
  rewardNaquadah: number;
  status: 'Unconquered' | 'Conquered' | 'Contested';
}

interface PlanetaryInvasionViewProps {
  resources: PlayerResources;
  onUpdateResources: (res: Partial<PlayerResources>) => void;
}

export const PlanetaryInvasionView: React.FC<PlanetaryInvasionViewProps> = ({
  resources,
  onUpdateResources,
}) => {
  const [colonies, setColonies] = useState<ColonyTarget[]>([
    { id: 'col_1', name: 'Alpha Prime Sector 4', galaxy: 'Milky Way', defenderStrength: 45000, populationGarrison: 120000, rewardNaquadah: 100000, status: 'Unconquered' },
    { id: 'col_2', name: 'Pegasus Outpost Theta', galaxy: 'Pegasus', defenderStrength: 85000, populationGarrison: 250000, rewardNaquadah: 250000, status: 'Unconquered' },
    { id: 'col_3', name: 'Destiny Relic World', galaxy: 'Destiny', defenderStrength: 150000, populationGarrison: 500000, rewardNaquadah: 600000, status: 'Unconquered' },
    { id: 'col_4', name: 'Jaffa Stronghold Chulak-2', galaxy: 'Milky Way', defenderStrength: 30000, populationGarrison: 80000, rewardNaquadah: 75000, status: 'Unconquered' },
  ]);

  const [deployedTroops, setDeployedTroops] = useState<string>('50000');
  const [feedback, setFeedback] = useState<string | null>(null);

  const calculateInvasionStrength = (troops: number) => {
    // Invasion strength based on population/troops + tech bonus
    const techMultiplier = 1.8; // Tech bonus modifier
    return Math.round(troops * techMultiplier);
  };

  const handleLaunchInvasion = (colonyId: string) => {
    const colony = colonies.find((c) => c.id === colonyId);
    if (!colony) return;

    const troops = parseInt(deployedTroops, 10);
    if (isNaN(troops) || troops <= 0) {
      sound.play('warning');
      setFeedback('Please enter a valid ground force troop count.');
      return;
    }

    if (troops > resources.attackUnits) {
      sound.play('warning');
      setFeedback(`Insufficient attack troops. You currently have ${resources.attackUnits.toLocaleString()} attack infantry.`);
      return;
    }

    if (resources.attackTurns < 10) {
      sound.play('warning');
      setFeedback('Insufficient attack turns to launch planetary invasion (Requires 10 Turns).');
      return;
    }

    const invasionPower = calculateInvasionStrength(troops);

    if (invasionPower >= colony.defenderStrength) {
      // Victory
      const casualties = Math.min(troops, Math.max(1, Math.round(troops * 0.05)));
      sound.play('confirm');
      onUpdateResources({
        attackTurns: resources.attackTurns - 10,
        naquadah: resources.naquadah + colony.rewardNaquadah,
        attackUnits: Math.max(0, resources.attackUnits - casualties),
      });

      setColonies(
        colonies.map((c) =>
          c.id === colonyId ? { ...c, status: 'Conquered' } : c
        )
      );
      setFeedback(`Victory! Planetary invasion of ${colony.name} successful. Plundered ${colony.rewardNaquadah.toLocaleString()} NQ! (${casualties.toLocaleString()} troops lost in action).`);
    } else {
      // Defeat
      const casualties = Math.min(troops, Math.max(5, Math.round(troops * 0.2)));
      sound.play('warning');
      onUpdateResources({
        attackTurns: resources.attackTurns - 10,
        attackUnits: Math.max(0, resources.attackUnits - casualties),
      });
      setFeedback(`Invasion repelled! Defender garrison overwhelmed our invasion force (${invasionPower.toLocaleString()} vs ${colony.defenderStrength.toLocaleString()}). Lost ${casualties.toLocaleString()} troops.`);
    }
  };

  return (
    <div id="planetary-invasion-view" className="space-y-6">
      <div className="border border-[#dedede] bg-white p-6">
        <div className="text-[9px] font-bold text-[#777777] tracking-[1.5px] uppercase mb-1">
          COMBAT & TARGET SYSTEMS · PLANETARY INVASION
        </div>
        <h2 className="text-2xl font-bold text-[#111111]">Planetary Invasion & Colony Conquest</h2>
        <p className="text-sm text-[#666666] mt-1 max-w-3xl leading-relaxed">
          Deploy ground forces and elite battalions to conquer neutral or enemy colonies. Invasion Strength is calculated from committed ground troop population and military technology multipliers.
        </p>
      </div>

      {feedback && (
        <div className="p-4 bg-[#fafafa] border border-[#111111] border-l-4 text-xs font-semibold flex justify-between items-center">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="font-bold cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Troop Deployment Configurator */}
      <div className="border border-[#dedede] bg-white p-6 space-y-4">
        <div className="border-b border-[#eeeeee] pb-3">
          <h3 className="font-bold text-sm text-[#111111] uppercase tracking-wider">Ground Force Deployment Command</h3>
          <span className="text-xs text-[#777777]">Set battalion size for upcoming planetary assaults (Consumes 10 Turns per drop)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[11px] font-bold text-[#555555] uppercase tracking-wider">
                Committed Ground Troops / Population
              </label>
              <span className="text-[10px] font-mono text-[#777777]">
                Available: <strong className="text-[#111111]">{resources.attackUnits.toLocaleString()}</strong>
              </span>
            </div>
            <input
              type="number"
              value={deployedTroops}
              onChange={(e) => setDeployedTroops(e.target.value)}
              className="w-full bg-[#fafafa] border border-[#dedede] px-3 py-2.5 font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
            />
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={() => setDeployedTroops(Math.floor(resources.attackUnits * 0.25).toString())}
                className="px-2 py-1 text-[10px] font-mono bg-[#eeeeee] hover:bg-[#dddddd] text-[#333333] cursor-pointer"
              >
                25%
              </button>
              <button
                type="button"
                onClick={() => setDeployedTroops(Math.floor(resources.attackUnits * 0.5).toString())}
                className="px-2 py-1 text-[10px] font-mono bg-[#eeeeee] hover:bg-[#dddddd] text-[#333333] cursor-pointer"
              >
                50%
              </button>
              <button
                type="button"
                onClick={() => setDeployedTroops(resources.attackUnits.toString())}
                className="px-2 py-1 text-[10px] font-mono bg-[#eeeeee] hover:bg-[#dddddd] text-[#333333] cursor-pointer"
              >
                Max ({resources.attackUnits.toLocaleString()})
              </button>
            </div>
          </div>
          <div className="bg-[#fafafa] p-4 border border-[#dedede]">
            <span className="text-[10px] font-bold text-[#777777] uppercase block">Calculated Invasion Strength</span>
            <strong className="text-xl font-mono text-emerald-700 block mt-1">
              {calculateInvasionStrength(parseInt(deployedTroops) || 0).toLocaleString()} ISS
            </strong>
            <span className="text-[10px] text-[#777777] block mt-1">Includes 1.8x Tech & Doctrine Multiplier</span>
          </div>
        </div>
      </div>

      {/* Target Colonies List */}
      <div className="space-y-4">
        <h3 className="font-bold text-sm text-[#111111] uppercase tracking-wider">Target Colonies & Outposts</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {colonies.map((col) => {
            const isConquered = col.status === 'Conquered';
            return (
              <div key={col.id} className="border border-[#dedede] bg-white p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-[#fafafa] border border-[#dedede] text-[#666666] uppercase">
                      {col.galaxy}
                    </span>
                    <span className={`font-mono text-xs font-bold uppercase ${isConquered ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {col.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-base text-[#111111]">{col.name}</h4>
                  <div className="mt-3 space-y-1 text-xs font-mono text-[#555555]">
                    <div>Defender Strength: <strong className="text-rose-700">{col.defenderStrength.toLocaleString()}</strong></div>
                    <div>Garrison Population: <strong className="text-[#111111]">{col.populationGarrison.toLocaleString()}</strong></div>
                    <div>Conquest Reward: <strong className="text-emerald-700">{col.rewardNaquadah.toLocaleString()} NQ</strong></div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#eeeeee]">
                  <button
                    type="button"
                    disabled={isConquered}
                    onClick={() => handleLaunchInvasion(col.id)}
                    className="w-full py-2.5 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#333333] transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Swords size={14} />
                    <span>{isConquered ? 'Colony Conquered ✓' : 'Launch Planetary Invasion (10 Turns) →'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
