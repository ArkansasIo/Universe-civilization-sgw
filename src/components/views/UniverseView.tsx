import React, { useState } from 'react';
import { Compass, Globe, Shield, Zap, Crosshair, Sparkles, Navigation, AlertTriangle, Eye, Rocket } from 'lucide-react';
import { sound } from '../../sound';
import { PlayerResources, PlanetColony } from '../../types';

interface UniverseViewProps {
  resources: PlayerResources;
  planets: PlanetColony[];
  onColonizePlanet: (coordinate: string, biome: string, name: string) => { success: boolean; message: string };
  onNavigate: (route: string) => void;
}

interface SolarSystemBody {
  position: number;
  name: string;
  biome: 'Terrestrial' | 'Desert' | 'Ice' | 'Volcanic' | 'Ocean' | 'Gas Giant' | 'Jungle' | 'Tomb World' | 'Metallic' | 'Crystalline';
  temperature: string;
  sizeKm: number;
  fields: number;
  hasMoon: boolean;
  owner?: string;
  isColonized: boolean;
}

interface StarSystem {
  systemNumber: number;
  galaxyNumber: number;
  name: string;
  bodies: SolarSystemBody[];
}

const BIOME_DESCRIPTIONS: Record<string, { desc: string; temp: string; color: string; bonuses: string }> = {
  Terrestrial: { desc: 'Temperate world with robust atmospheric pressure and fertile crust.', temp: '+15°C', color: 'bg-emerald-500/10 text-emerald-700 border-emerald-300', bonuses: '+15% Metal Yield, Balanced Orbits' },
  Desert: { desc: 'Arid mineral-rich crust with high abundance of heavy silicates.', temp: '+65°C', color: 'bg-amber-500/10 text-amber-700 border-amber-300', bonuses: '+30% Crystal Yield, Solar Intensity Boost' },
  Ice: { desc: 'Frozen glacial sphere containing massive underground deuterium reserves.', temp: '-140°C', color: 'bg-cyan-500/10 text-cyan-700 border-cyan-300', bonuses: '+45% Deuterium Synthesis, Low Heat Dissipation' },
  Volcanic: { desc: 'Extreme magmatic mantle ideal for heavy armor and metallurgy works.', temp: '+320°C', color: 'bg-rose-500/10 text-rose-700 border-rose-300', bonuses: '+50% Metal Extraction, Volley Power +10%' },
  Ocean: { desc: 'Deep liquid hydrosphere with high deuterium concentrations.', temp: '+22°C', color: 'bg-blue-500/10 text-blue-700 border-blue-300', bonuses: '+40% Deuterium Yield, Shield Harmonic Purity' },
  'Gas Giant': { desc: 'Massive atmospheric leviathan with pressurized plasma clouds.', temp: '-50°C', color: 'bg-purple-500/10 text-purple-700 border-purple-300', bonuses: '+100% Energy Generation from Solar Collectors' },
  Jungle: { desc: 'Dense tropical canopy teeming with biological biomass and rapid resource recycling.', temp: '+30°C', color: 'bg-green-500/10 text-green-700 border-green-300', bonuses: '+20% Population Growth, Biomass Refinement' },
  'Tomb World': { desc: 'Ancient irradiated wasteland containing dormant precursor artifacts.', temp: '-10°C', color: 'bg-zinc-500/10 text-zinc-700 border-zinc-300', bonuses: '+35% Tech Research Speed, Salvage Yields' },
  Metallic: { desc: 'Solid iron-nickel core planetoid with high structural density.', temp: '+80°C', color: 'bg-orange-500/10 text-orange-700 border-orange-300', bonuses: '+60% Metal Output, Hull Armor Durability +15%' },
  Crystalline: { desc: 'Glittering quartz crust refracting energy beams across the sector.', temp: '+10°C', color: 'bg-indigo-500/10 text-indigo-700 border-indigo-300', bonuses: '+50% Crystal Extract, Quantum Sensor Range' },
};

export const UniverseView: React.FC<UniverseViewProps> = ({
  resources,
  planets,
  onColonizePlanet,
  onNavigate,
}) => {
  const [selectedGalaxy, setSelectedGalaxy] = useState<number>(1);
  const [selectedSystem, setSelectedSystem] = useState<number>(104);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const generateSystemBodies = (galaxy: number, system: number): SolarSystemBody[] => {
    const biomes: SolarSystemBody['biome'][] = ['Terrestrial', 'Desert', 'Ice', 'Volcanic', 'Ocean', 'Gas Giant', 'Jungle', 'Tomb World', 'Metallic', 'Crystalline'];
    const names = ['Prime', 'Secundus', 'Tertius', 'Majoris', 'Minor', 'Apex', 'Core', 'Deep', 'Vanguard', 'Horizon', 'Outpost', 'Haven', 'Nexus', 'Echo', 'Throne'];
    
    return Array.from({ length: 15 }, (_, i) => {
      const pos = i + 1;
      const biome = biomes[(galaxy * 7 + system * 3 + pos) % biomes.length];
      const isPlayerColony = planets.some((p) => p.coordinate === `${galaxy}:${system}:${pos}`);
      const hasEnemy = !isPlayerColony && (pos % 3 === 0 || pos === 5 || pos === 12);

      return {
        position: pos,
        name: `System [${galaxy}:${system}:${pos}] ${names[i]}`,
        biome,
        temperature: BIOME_DESCRIPTIONS[biome]?.temp || '+20°C',
        sizeKm: 8000 + pos * 950,
        fields: 120 + (16 - pos) * 12,
        hasMoon: pos % 4 === 0,
        owner: isPlayerColony ? 'Commander (You)' : hasEnemy ? ['Zergon Hegemony', 'Syndicate Remnant', 'Void Nomads', 'Celestial Empire'][(pos + system) % 4] : undefined,
        isColonized: isPlayerColony,
      };
    });
  };

  const currentBodies = generateSystemBodies(selectedGalaxy, selectedSystem);

  const handleColonize = (body: SolarSystemBody) => {
    const coord = `${selectedGalaxy}:${selectedSystem}:${body.position}`;
    if (resources.deuterium < 10000 || resources.crystal < 15000) {
      sound.play('warning');
      setFeedback({ type: 'error', text: 'Colonization requires 10,000 Deuterium and 15,000 Crystal.' });
      return;
    }

    const res = onColonizePlanet(coord, body.biome, `Colony ${selectedGalaxy}-${selectedSystem}-${body.position}`);
    if (res.success) {
      sound.play('success');
      setFeedback({ type: 'success', text: `Successfully established planetary colony at coordinate [${coord}]!` });
    } else {
      sound.play('warning');
      setFeedback({ type: 'error', text: res.message });
    }
  };

  return (
    <div id="universe-view" className="space-y-6">
      <div className="border border-[#dedede] bg-white p-6">
        <div className="text-[9px] font-bold text-[#777777] tracking-[1.5px] uppercase mb-1">
          MACRO-COSMIC ASTROMETRY · OGAME UNIVERSE GRID
        </div>
        <h2 className="text-2xl font-bold text-[#111111]">Universe Galaxy & Star Systems</h2>
        <p className="text-sm text-[#666666] mt-1 max-w-3xl leading-relaxed">
          Traverse the interstellar expanse across 9 Galaxies and 499 Solar Systems. Scan planetary biomes, evaluate orbital temperatures, manage colony expansions, and survey hostile sector threats.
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
          <button type="button" onClick={() => setFeedback(null)} className="font-bold cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Navigation Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#fafafa] border border-[#dedede] p-6">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-[#111111] uppercase tracking-wider">
            Select Galaxy (1 - 9)
          </label>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {Array.from({ length: 9 }, (_, i) => i + 1).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  sound.play('click');
                  setSelectedGalaxy(g);
                }}
                className={`px-3.5 py-2 text-xs font-mono font-bold border transition-colors cursor-pointer ${
                  selectedGalaxy === g
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#111111] border-[#dedede] hover:border-[#111111]'
                }`}
              >
                G{g}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-[#111111] uppercase tracking-wider">
            Solar System (1 - 499)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={499}
              value={selectedSystem}
              onChange={(e) => setSelectedSystem(Math.max(1, Math.min(499, parseInt(e.target.value) || 1)))}
              className="px-3 py-2 bg-white border border-[#dedede] font-mono text-xs text-[#111111] focus:outline-none focus:border-[#111111] w-32"
            />
            <button
              type="button"
              onClick={() => {
                sound.play('confirm');
                setSelectedSystem((s) => (s < 499 ? s + 1 : 1));
              }}
              className="px-4 py-2 bg-[#111111] text-white text-xs font-bold uppercase hover:bg-[#333333] transition-colors cursor-pointer"
            >
              Next System →
            </button>
          </div>
        </div>
      </div>

      {/* System Orbits Table (Positions 1 - 15) */}
      <div className="border border-[#dedede] bg-white overflow-hidden">
        <div className="px-6 py-4 bg-[#fafafa] border-b border-[#dedede] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-[#777777] uppercase tracking-wider">
              Solar System Sector Map
            </span>
            <h3 className="text-base font-bold text-[#111111]">
              Galaxy {selectedGalaxy} : System {selectedSystem}
            </h3>
          </div>
          <span className="text-xs font-mono px-3 py-1 bg-[#111111] text-white font-bold">
            15 Orbital Positions Active
          </span>
        </div>

        <div className="divide-y divide-[#dedede]">
          {currentBodies.map((body) => {
            const biomeInfo = BIOME_DESCRIPTIONS[body.biome] || BIOME_DESCRIPTIONS['Terrestrial'];

            return (
              <div key={body.position} className="p-4 sm:p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 hover:bg-[#fafafa]/60 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 border border-[#111111] flex items-center justify-center font-mono font-bold text-sm bg-white shrink-0">
                    {body.position}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#111111]">{body.name}</span>
                      <span className={`px-2 py-0.5 text-[10px] font-mono font-bold border ${biomeInfo.color}`}>
                        {body.biome}
                      </span>
                      {body.hasMoon && (
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-mono font-bold">
                          🌙 Orbiting Moon
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#666666] mt-1 leading-relaxed">
                      {biomeInfo.desc}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-[11px] font-mono text-[#555555]">
                      <span>Temp: <strong className="text-[#111111]">{body.temperature}</strong></span>
                      <span>Diameter: <strong className="text-[#111111]">{body.sizeKm.toLocaleString()} km</strong></span>
                      <span>Max Fields: <strong className="text-[#111111]">{body.fields}</strong></span>
                    </div>
                    <div className="text-[11px] font-mono text-emerald-700 mt-1 font-semibold">
                      Bonus: {biomeInfo.bonuses}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full lg:w-auto justify-end">
                  {body.isColonized ? (
                    <span className="px-3.5 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-bold font-mono">
                      ✓ Player Colony
                    </span>
                  ) : body.owner ? (
                    <div className="text-right">
                      <span className="text-xs font-bold text-rose-700 block">Occupied: {body.owner}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => {
                            sound.play('click');
                            onNavigate('spy');
                          }}
                          className="px-2.5 py-1 border border-[#dedede] bg-white text-[#111111] text-[11px] font-bold hover:border-[#111111] cursor-pointer"
                        >
                          Spy
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.play('click');
                            onNavigate('targets');
                          }}
                          className="px-2.5 py-1 bg-[#111111] text-white text-[11px] font-bold hover:bg-[#333333] cursor-pointer"
                        >
                          Attack
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleColonize(body)}
                      className="px-4 py-2 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#333333] transition-colors cursor-pointer flex items-center gap-2"
                    >
                      <Rocket size={14} />
                      <span>Colonize Planet (10k Deut, 15k Cryst)</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
