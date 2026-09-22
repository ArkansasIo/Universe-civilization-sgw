import React from 'react';
import { RotateCw, Sparkles, User, RefreshCw, Cpu, Database, Shield, Zap } from 'lucide-react';
import { sound } from '../sound';
import { PlayerProfile, PlayerResources } from '../types';

interface TopbarProps {
  activeRoute: string;
  profile: PlayerProfile;
  resources: PlayerResources;
  cronAutoTickEnabled?: boolean;
  nextTickSeconds?: number;
  onProcessTurn: () => void;
  onResetGame: () => void;
  onNavigate?: (route: string) => void;
}

const ROUTE_LABELS: Record<string, { section: string; title: string }> = {
  dashboard: { section: 'COMMAND CENTER', title: 'Dashboard Overview' },
  'turn-system': { section: 'COMMAND CENTER', title: 'Empire Turn Engine (6 Turns/Min)' },
  'account-info': { section: 'COMMAND CENTER', title: 'Commander Information' },
  resources: { section: 'COMMAND CENTER', title: 'Naquadah Reserves & Vault' },
  income: { section: 'COMMAND CENTER', title: 'Planetary Income Models' },
  'military-stats': { section: 'COMMAND CENTER', title: 'Military Strength & DefCon' },
  targets: { section: 'ATTACK & COMBAT', title: 'Target Realms' },
  'planetary-invasion': { section: 'ATTACK & COMBAT', title: 'Planetary Invasion & Ground Siege' },
  spy: { section: 'ATTACK & COMBAT', title: 'Covert Reconnaissance' },
  sabotage: { section: 'ATTACK & COMBAT', title: 'Covert Sabotage' },
  'attack-log': { section: 'ATTACK & COMBAT', title: 'Battle Engagements Log' },
  weapons: { section: 'ARMORY ARSENAL', title: 'Weapons Inventory' },
  armors: { section: 'ARMORY ARSENAL', title: 'Armors & Combat Vehicles' },
  shields: { section: 'ARMORY ARSENAL', title: 'Deflector Shields & Barriers' },
  'weapon-market': { section: 'ARMORY ARSENAL', title: 'Arms Exchange' },
  repair: { section: 'ARMORY ARSENAL', title: 'Weapon Repair Facility' },
  universe: { section: 'ORBITAL SHIPYARD', title: 'Universe Galaxy Map' },
  units: { section: 'PERSONNEL & TRAINING', title: 'Troop Training' },
  miners: { section: 'PERSONNEL & TRAINING', title: 'Industrial Workforce' },
  'super-units': { section: 'PERSONNEL & TRAINING', title: 'Elite Super Units' },
  'unit-production': { section: 'PERSONNEL & TRAINING', title: 'Population Generation' },
  'unit-roster-90': { section: 'PERSONNEL & TRAINING', title: '90-Class Unit Roster' },
  'tech-tree': { section: 'TECHNOLOGY ARCHIVE', title: 'Master Technology Tree & Visual Unlock Graph' },
  'tech-library': { section: 'TECHNOLOGY ARCHIVE', title: 'Research Library & Laboratory Focus' },
  'eve-blueprints': { section: 'TECHNOLOGY ARCHIVE', title: 'EVE Blueprints & ME/TE' },
  'tech-offense': { section: 'TECHNOLOGY ARCHIVE', title: 'Offensive Research' },
  'tech-defense': { section: 'TECHNOLOGY ARCHIVE', title: 'Defensive Grids' },
  'tech-covert': { section: 'TECHNOLOGY ARCHIVE', title: 'Covert Operations Tech' },
  'tech-anti-covert': { section: 'TECHNOLOGY ARCHIVE', title: 'Subspace Counter-Sensors' },
  factories: { section: 'INDUSTRIAL COMPLEX', title: 'Planetary Mines & Nanite Factories' },
  shipyard: { section: 'ORBITAL SHIPYARD', title: 'Orbital Shipyard & Fleet Drydocks' },
  'space-stations': { section: 'ORBITAL SHIPYARD', title: 'Orbital Starbases & Space Stations' },
  defenses: { section: 'PLANETARY DEFENSE', title: 'Planetary Defense Grid Matrix' },
  expeditions: { section: 'DEEP SPACE MISSIONS', title: 'Deep Space Expeditions & Anomalies' },
  megastructures: { section: 'STELLAR ENGINEERING', title: 'Stellar Megastructure Projects' },
  'nms-universe': { section: 'DEEP SPACE MISSIONS', title: 'No Man\'s Sky Procedural Universe' },
  'stargate-network': { section: 'DEEP SPACE MISSIONS', title: 'Stargate & Interstellar Jump Gates' },
  'spy-log': { section: 'INTELLIGENCE BUREAU', title: 'Covert Missions History' },
  'enemy-intelligence': { section: 'INTELLIGENCE BUREAU', title: 'Enemy Intel Reports' },
  'resource-exchange': { section: 'COMMERCE & LOGISTICS', title: 'Resource Market' },
  'mercenary-market': { section: 'COMMERCE & LOGISTICS', title: 'Mercenary Guild' },
  'bank-vault': { section: 'COMMERCE & LOGISTICS', title: 'Imperial Bank & Vault' },
  rankings: { section: 'GALACTIC COUNCIL', title: 'Realm Leaderboards' },
  alliances: { section: 'GALACTIC COUNCIL', title: 'Alliances & Coalitions' },
  messages: { section: 'GALACTIC COUNCIL', title: 'Subspace Communications' },
  'planet-list': { section: 'WORLDS & COLONIES', title: 'Colonial Registry' },
  'planet-bonuses': { section: 'WORLDS & COLONIES', title: 'Planetary Modifiers' },
  'planet-defenses': { section: 'WORLDS & COLONIES', title: 'Orbital Defense Cannons' },
  'planet-power': { section: 'WORLDS & COLONIES', title: 'Planetary Power Grid' },
  'moon-bases': { section: 'WORLDS & COLONIES', title: 'Moon Bases & Phalanxes' },
  ship: { section: 'FLAGSHIP MOTHERSHIP', title: 'Mothership Core' },
  modules: { section: 'FLAGSHIP MOTHERSHIP', title: 'Vessel Modular Upgrades' },
  exploration: { section: 'FLAGSHIP MOTHERSHIP', title: 'Deep Space Recon' },
  'cron-jobs': { section: 'AUTOMATION & CRON', title: 'Empire Cron Scheduler' },
  'cron-logs': { section: 'AUTOMATION & CRON', title: 'Cron Execution Logs' },
  'cron-cli': { section: 'AUTOMATION & CRON', title: 'Server Crontab CLI Reference' },
  'store-battlepass': { section: 'STORE & BATTLE PASS', title: 'Imperial Store, Battle Pass & VIP Pass' },
  'account-profiles': { section: 'COMMAND MATRIX', title: 'Commander Character Slots & Profiles' },
  'mmorpg-ogame': { section: 'MMORPG GALAXY HUB', title: 'Guild Raids, Live Chat & Interstellar Bosses' },
  'hyperspace-systems': { section: 'FTL & TITAN PROPULSION', title: 'Hyperspace Drives & Titan Motherships' },
  'stellar-encyclopedia': { section: 'WORLDS & COLONIES', title: 'Stellar Planetary & Lunar Encyclopedia' },
  race: { section: 'REALM PROFILE', title: 'Race & Government Faction' },
  vacation: { section: 'REALM PROFILE', title: 'Vacation Shielding' },
  ascension: { section: 'REALM PROFILE', title: 'Ascension Chamber' },
};

export const Topbar: React.FC<TopbarProps> = ({
  activeRoute,
  profile,
  resources,
  cronAutoTickEnabled = true,
  nextTickSeconds = 60,
  onProcessTurn,
  onResetGame,
  onNavigate,
}) => {
  const currentMeta = ROUTE_LABELS[activeRoute] || {
    section: 'UNIVERSE CIVILIZATION',
    title: 'Command Interface',
  };

  return (
    <header
      id="app-topbar"
      className="h-20 border-b border-[#dedede] bg-white px-8 flex items-center justify-between shrink-0"
    >
      <div>
        <div className="text-[9px] font-bold text-[#777777] tracking-[1.5px] uppercase mb-1">
          UNIVERSE CIVILIZATION: EMPIRE AT WARS / {currentMeta.section}
        </div>
        <h1 className="text-xl font-bold text-[#111111] tracking-tight">{currentMeta.title}</h1>
      </div>

      {/* Top Bar Resource Header */}
      <div className="hidden xl:flex items-center gap-6 border border-[#dedede] bg-[#fafafa] px-4 py-2 font-mono text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-[#777777] uppercase">Naq:</span>
          <span className="font-bold text-[#111111]">{resources.naquadah.toLocaleString()}</span>
        </div>
        <div className="w-px h-4 bg-[#dedede]" />
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-[#777777] uppercase">Metal:</span>
          <span className="font-bold text-[#111111]">{(resources.metal ?? 50000).toLocaleString()}</span>
        </div>
        <div className="w-px h-4 bg-[#dedede]" />
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-[#777777] uppercase">Crystal:</span>
          <span className="font-bold text-[#111111]">{(resources.crystal ?? 30000).toLocaleString()}</span>
        </div>
        <div className="w-px h-4 bg-[#dedede]" />
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-[#777777] uppercase">Deut:</span>
          <span className="font-bold text-[#111111]">{(resources.deuterium ?? 15000).toLocaleString()}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Live Background Cron Status */}
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('cron-jobs')}
            title="Open Cron Job Scheduling System"
            className="hidden sm:flex items-center border border-[#dedede] bg-[#fafafa] hover:border-[#111111] px-2.5 py-1.5 text-xs transition-colors cursor-pointer"
          >
            <span
              className={`w-2 h-2 rounded-full mr-2 ${
                cronAutoTickEnabled ? 'bg-[#16a34a] animate-pulse' : 'bg-[#dc2626]'
              }`}
            />
            <span className="text-[10px] font-bold text-[#777777] uppercase mr-1.5">CRON:</span>
            <span className="font-mono font-bold text-[#111111]">
              {cronAutoTickEnabled ? `00:${nextTickSeconds.toString().padStart(2, '0')}` : 'PAUSED'}
            </span>
          </button>
        )}

        {/* Turn Pill & Process Action */}
        <div className="flex items-center border border-[#dedede] bg-[#fafafa]">
          <span className="px-3 py-1.5 text-xs text-[#555555] font-medium border-r border-[#dedede]">
            TURNS <b className="text-[#111111] ml-1 font-bold">{resources.attackTurns}</b>
          </span>
          <button
            type="button"
            id="process-turn-btn"
            onClick={() => {
              sound.play('confirm');
              onProcessTurn();
            }}
            title="Advance turn cycle to collect natural income and population"
            className="px-2.5 py-1.5 text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCw size={12} />
            <span>Process Turn</span>
          </button>
        </div>

        {/* Commander Status Badge */}
        <div className="border border-[#dedede] px-3 py-1.5 text-xs text-[#222222] bg-[#ffffff] flex items-center gap-2">
          <User size={13} className="text-[#666666]" />
          <span className="font-semibold">{profile.username}</span>
          <span className="text-[10px] text-[#888888]">({profile.rankName})</span>
        </div>

        {/* Reset / Reload Demo Account */}
        <button
          type="button"
          id="reset-game-state-btn"
          onClick={() => {
            sound.play('warning');
            onResetGame();
          }}
          title="Reset back to default demo state"
          className="border border-[#dedede] px-2.5 py-1.5 text-xs text-[#666666] hover:text-[#111111] hover:border-[#111111] transition-colors flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw size={12} />
          <span>Reset</span>
        </button>
      </div>
    </header>
  );
};
