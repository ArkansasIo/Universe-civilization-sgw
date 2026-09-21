import React from 'react';
import { PlayerProfile, PlayerResources, Race } from '../../types';
import { RACES } from '../../gameData';

interface IncomeViewProps {
  profile: PlayerProfile;
  resources: PlayerResources;
  naturalIncome: number;
}

export const IncomeView: React.FC<IncomeViewProps> = ({
  profile,
  resources,
  naturalIncome,
}) => {
  const currentRace = RACES.find((r) => r.id === profile.race);

  // Exact formula terms
  const untrainedYield = resources.untrainedUnits * 20;
  const workforceYield = (resources.miners + resources.lifers) * 80;
  const planetYield = 15400 + 8600 + 22000; // sum of owned planet baseline income
  const subtotal = untrainedYield + workforceYield + planetYield;

  const raceMultiplier = currentRace?.incomeModifier || 1.0;
  const defconMultipliers: Record<number, number> = {
    0: 1.0,
    1: 0.9,
    2: 0.8,
    3: 0.6,
    4: 0.3,
  };
  const defconMultiplier = defconMultipliers[profile.defconLevel] ?? 1.0;

  return (
    <div id="income-view" className="space-y-6">
      <div className="border border-[#dedede] bg-white p-6">
        <div className="text-[9px] font-bold text-[#777777] tracking-[1.5px] uppercase mb-1">
          ECONOMIC PROJECTIONS · REVENUE BREAKDOWN
        </div>
        <h2 className="text-2xl font-bold text-[#111111]">Income Model & Calculations</h2>
        <p className="text-sm text-[#666666] mt-1 max-w-2xl leading-relaxed">
          Natural income is generated automatically every 30-minute turn cycle. Untrained population
          provides basic trade tax, miners extract ore, and colonies generate tribute, modified by
          race biology and DefCon state.
        </p>
      </div>

      {/* Net Income Headline Tile */}
      <div className="border border-[#dedede] bg-[#fafafa] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-[#777777] uppercase tracking-wider">
            Total Projected Income per Turn Cycle
          </span>
          <strong className="block text-3xl sm:text-4xl font-mono font-bold text-[#111111] mt-1">
            +{naturalIncome.toLocaleString()} Naquadah
          </strong>
          <small className="text-xs text-[#666666] block mt-1">
            Calculated across 48 turns/day = ~{(naturalIncome * 48).toLocaleString()} Naquadah daily output
          </small>
        </div>
        <div className="border border-[#dedede] bg-white p-4 text-xs space-y-1">
          <div className="flex justify-between gap-6">
            <span className="text-[#666666]">Race Modifier:</span>
            <b className="font-mono font-bold text-[#111111]">×{raceMultiplier.toFixed(2)} ({currentRace?.name})</b>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-[#666666]">DefCon Stance:</span>
            <b className="font-mono font-bold text-[#111111]">×{defconMultiplier.toFixed(2)} (Alert {profile.defconLevel})</b>
          </div>
        </div>
      </div>

      {/* Mathematical Breakdown Table */}
      <div className="border border-[#dedede] bg-white p-6">
        <h3 className="font-bold text-sm text-[#111111] uppercase tracking-wider border-b border-[#eeeeee] pb-3 mb-4">
          Natural Revenue Components
        </h3>

        <div className="divide-y divide-[#eeeeee] text-xs">
          <div className="py-3 flex items-center justify-between">
            <div>
              <strong className="text-[#111111] block">Untrained Population Yield</strong>
              <small className="text-[#777777]">{resources.untrainedUnits.toLocaleString()} units × 20 Naquadah</small>
            </div>
            <span className="font-mono font-bold text-[#111111]">+{untrainedYield.toLocaleString()}</span>
          </div>

          <div className="py-3 flex items-center justify-between">
            <div>
              <strong className="text-[#111111] block">Industrial Workforce (Miners & Lifers)</strong>
              <small className="text-[#777777]">
                {(resources.miners + resources.lifers).toLocaleString()} miners × 80 Naquadah
              </small>
            </div>
            <span className="font-mono font-bold text-[#111111]">+{workforceYield.toLocaleString()}</span>
          </div>

          <div className="py-3 flex items-center justify-between">
            <div>
              <strong className="text-[#111111] block">Off-World Colony Output</strong>
              <small className="text-[#777777]">Alpha Site, Chulak & Abydos mines</small>
            </div>
            <span className="font-mono font-bold text-[#111111]">+{planetYield.toLocaleString()}</span>
          </div>

          <div className="py-3 flex items-center justify-between bg-[#fafafa] -mx-6 px-6 font-bold">
            <span className="text-[#111111]">Gross Subtotal</span>
            <span className="font-mono text-[#111111]">{subtotal.toLocaleString()} Naquadah</span>
          </div>

          <div className="py-3 flex items-center justify-between">
            <div>
              <strong className="text-[#111111] block">Race Income Modifier ({currentRace?.name})</strong>
              <small className="text-[#777777]">{currentRace?.bonusLabel}</small>
            </div>
            <span className="font-mono text-[#111111]">×{raceMultiplier.toFixed(3)}</span>
          </div>

          <div className="py-3 flex items-center justify-between">
            <div>
              <strong className="text-[#111111] block">DefCon Alert Operational Penalty</strong>
              <small className="text-[#777777]">
                {profile.defconLevel === 0 ? 'DefCon 0: No economic penalty' : `DefCon ${profile.defconLevel}: Increased military state`}
              </small>
            </div>
            <span className="font-mono text-[#111111]">×{defconMultiplier.toFixed(2)}</span>
          </div>

          <div className="py-3.5 flex items-center justify-between bg-[#111111] text-white -mx-6 px-6 font-bold text-sm">
            <span>Net Output per Turn</span>
            <span className="font-mono">+{naturalIncome.toLocaleString()} Naquadah</span>
          </div>
        </div>
      </div>
    </div>
  );
};
