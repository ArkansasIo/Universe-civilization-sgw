import React from 'react';
import { PlayerResources } from '../types';

interface HudMetricsProps {
  resources: PlayerResources;
}

export const HudMetrics: React.FC<HudMetricsProps> = ({ resources }) => {
  return (
    <div
      id="hud-metrics-grid"
      className="grid grid-cols-2 md:grid-cols-4 border border-[#dedede] bg-white mb-6 divide-y md:divide-y-0 md:divide-x divide-[#dedede]"
    >
      <div className="p-3 sm:p-4">
        <span className="block text-[10px] font-bold text-[#777777] uppercase tracking-wider">
          Naquadah (Sovereign)
        </span>
        <strong className="block text-xl sm:text-2xl font-bold tracking-tight text-[#111111] my-0.5 font-mono">
          {resources.naquadah.toLocaleString()}
        </strong>
        <small className="block text-[10px] text-[#888888]">
          Protected Vault: {resources.bankedNaquadah.toLocaleString()}
        </small>
      </div>

      <div className="p-3 sm:p-4">
        <span className="block text-[10px] font-bold text-[#777777] uppercase tracking-wider">
          Metal Ore
        </span>
        <strong className="block text-xl sm:text-2xl font-bold tracking-tight text-[#111111] my-0.5 font-mono">
          {(resources.metal ?? 50000).toLocaleString()}
        </strong>
        <small className="block text-[10px] text-[#888888]">
          Hull alloys & armor plating
        </small>
      </div>

      <div className="p-3 sm:p-4">
        <span className="block text-[10px] font-bold text-[#777777] uppercase tracking-wider">
          Crystal Silicate
        </span>
        <strong className="block text-xl sm:text-2xl font-bold tracking-tight text-[#111111] my-0.5 font-mono">
          {(resources.crystal ?? 30000).toLocaleString()}
        </strong>
        <small className="block text-[10px] text-[#888888]">
          Circuits, optics & deflector shields
        </small>
      </div>

      <div className="p-3 sm:p-4">
        <span className="block text-[10px] font-bold text-[#777777] uppercase tracking-wider">
          Deuterium / Power Grid
        </span>
        <strong className="block text-xl sm:text-2xl font-bold tracking-tight text-[#111111] my-0.5 font-mono">
          {(resources.deuterium ?? 15000).toLocaleString()}{' '}
          <span className="text-xs text-[#666666]">
            / {(resources.energy ?? 500).toLocaleString()} MW
          </span>
        </strong>
        <small className="block text-[10px] text-[#888888]">
          Subspace fuel & reactor energy
        </small>
      </div>
    </div>
  );
};
