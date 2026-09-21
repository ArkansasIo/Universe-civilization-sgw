import React, { useState } from 'react';
import {
  OGameShip,
  OGameShipCategory,
  PlayerResources,
  ShipyardQueueItem,
  FleetFormation,
  FleetFormationType,
} from '../../types';
import { FLEET_FORMATIONS } from '../../ogameData';
import { sound } from '../../sound';

interface ShipyardViewProps {
  ships: OGameShip[];
  resources: PlayerResources;
  shipyardQueue: ShipyardQueueItem[];
  selectedFormation: FleetFormationType;
  onSelectFormation: (formation: FleetFormationType) => void;
  onBuildShips: (shipId: string, quantity: number) => void;
  onCancelShipyardQueue: (queueId: string) => void;
}

const CATEGORIES: { id: OGameShipCategory | 'all'; label: string; icon: string }[] = [
  { id: 'all', label: 'All Vessels', icon: '✦' },
  { id: 'civilian', label: 'Civilian & Haulers', icon: '📦' },
  { id: 'combat', label: 'Escorts & Cruisers', icon: '⚔' },
  { id: 'carrier', label: 'Carrier Wings', icon: '🛫' },
  { id: 'capital', label: 'Capital & Titans', icon: '👑' },
];

export const ShipyardView: React.FC<ShipyardViewProps> = ({
  ships,
  resources,
  shipyardQueue,
  selectedFormation,
  onSelectFormation,
  onBuildShips,
  onCancelShipyardQueue,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<OGameShipCategory | 'all'>('all');
  const [buildQuantities, setBuildQuantities] = useState<Record<string, number>>({});
  const [selectedShip, setSelectedShip] = useState<OGameShip>(ships[0] || null);

  const filteredShips = ships.filter(
    (s) => selectedCategory === 'all' || s.category === selectedCategory
  );

  const getQuantityToBuild = (shipId: string) => buildQuantities[shipId] || 1;

  const handleSetQuantity = (shipId: string, qty: number) => {
    setBuildQuantities((prev) => ({
      ...prev,
      [shipId]: Math.max(1, qty),
    }));
  };

  const calculateMaxAffordable = (ship: OGameShip): number => {
    const maxM = ship.cost.metal > 0 ? Math.floor((resources.metal ?? 0) / ship.cost.metal) : 9999;
    const maxC = ship.cost.crystal > 0 ? Math.floor((resources.crystal ?? 0) / ship.cost.crystal) : 9999;
    const maxD = ship.cost.deuterium > 0 ? Math.floor((resources.deuterium ?? 0) / ship.cost.deuterium) : 9999;
    return Math.max(0, Math.min(maxM, maxC, maxD));
  };

  const canAfford = (ship: OGameShip, qty: number): boolean => {
    return (
      (resources.metal ?? 0) >= ship.cost.metal * qty &&
      (resources.crystal ?? 0) >= ship.cost.crystal * qty &&
      (resources.deuterium ?? 0) >= ship.cost.deuterium * qty
    );
  };

  const totalFleetSize = ships.reduce((sum, s) => sum + (s.quantity || 0), 0);
  const totalFleetAttack = ships.reduce((sum, s) => sum + (s.weaponPower * (s.quantity || 0)), 0);
  const totalFleetShield = ships.reduce((sum, s) => sum + (s.shield * (s.quantity || 0)), 0);

  const activeFormation = FLEET_FORMATIONS.find((f) => f.id === selectedFormation) || FLEET_FORMATIONS[0];

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="border border-[#111111] bg-white p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-wider">ORBITAL SHIPYARD & NAVAL COMMAND</span>
              <span className="px-2 py-0.5 text-[10px] font-mono border border-[#111111] bg-[#f8fafc]">
                OGAME SPEC §17-21, 25
              </span>
            </div>
            <p className="text-xs text-[#666666] mt-1">
              Zero-g drydocks constructing civilian transports, heavy capital cruisers, fighter carriers,
              and planet-breaker Titan flagships. Configure fleet combat doctrines and tactical formations.
            </p>
          </div>

          {/* Fleet Readiness Metrics */}
          <div className="flex items-center gap-3 text-xs font-mono">
            <div className="border border-[#111111] bg-[#f8fafc] p-2.5 min-w-[120px]">
              <div className="text-[10px] text-[#666666]">ACTIVE FLEET</div>
              <div className="font-bold text-[#111111]">{totalFleetSize.toLocaleString()} Hulls</div>
            </div>
            <div className="border border-[#111111] bg-[#f8fafc] p-2.5 min-w-[120px]">
              <div className="text-[10px] text-[#666666]">ALPHA ATTACK</div>
              <div className="font-bold text-[#22c55e]">
                {Math.round(totalFleetAttack * activeFormation.attackModifier).toLocaleString()}
              </div>
            </div>
            <div className="border border-[#111111] bg-[#f8fafc] p-2.5 min-w-[120px]">
              <div className="text-[10px] text-[#666666]">DEFLECTOR RATING</div>
              <div className="font-bold text-[#2563eb]">
                {Math.round(totalFleetShield * activeFormation.defenseModifier).toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Fleet Formation Selector (Spec Section 25) */}
        <div className="mt-4 pt-3 border-t border-[#e2e8f0]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#111111]">Tactical Fleet Formation:</span>
            <span className="text-[11px] font-mono text-[#666666]">
              Atk: x{activeFormation.attackModifier} | Def: x{activeFormation.defenseModifier} | Spd: x{activeFormation.speedModifier}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FLEET_FORMATIONS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  sound.play('click');
                  onSelectFormation(f.id);
                }}
                className={`px-3 py-1 text-xs font-mono transition-colors cursor-pointer border ${
                  selectedFormation === f.id
                    ? 'border-[#111111] bg-[#111111] text-white font-bold'
                    : 'border-[#cccccc] hover:border-[#111111] bg-white text-[#111111]'
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Shipyard Production Queue */}
      {shipyardQueue.length > 0 && (
        <div className="border border-[#111111] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-bold mb-3">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] animate-ping" />
              ORBITAL SHIPYARD PRODUCTION QUEUE ({shipyardQueue.length} Batches)
            </span>
          </div>

          <div className="space-y-3">
            {shipyardQueue.map((item) => {
              const progressPercent = Math.min(
                100,
                Math.max(
                  5,
                  ((item.totalTimeSeconds - item.remainingSeconds) / item.totalTimeSeconds) * 100
                )
              );

              return (
                <div key={item.id} className="p-3 border border-[#e2e8f0] bg-[#f8fafc]">
                  <div className="flex items-center justify-between text-xs font-mono mb-1">
                    <span className="font-bold text-[#111111]">
                      {item.shipName} × {item.quantity} units ({item.completedQuantity}/{item.quantity} built)
                    </span>
                    <span className="text-[#666666]">
                      Time remaining: {formatSeconds(item.remainingSeconds)}
                    </span>
                  </div>

                  <div className="w-full bg-[#e2e8f0] h-2 mb-2 overflow-hidden">
                    <div
                      className="bg-[#111111] h-full transition-all duration-1000"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onCancelShipyardQueue(item.id)}
                      className="text-[11px] font-mono text-[#dc2626] hover:underline cursor-pointer"
                    >
                      [Cancel Construction Order]
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Grid: Category filter + Ship cards (8 cols) + Detail Dossier (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  sound.play('click');
                  setSelectedCategory(cat.id);
                }}
                className={`px-3 py-1.5 text-xs font-mono transition-colors cursor-pointer border ${
                  selectedCategory === cat.id
                    ? 'border-[#111111] bg-[#111111] text-white font-bold'
                    : 'border-[#cccccc] hover:border-[#111111] bg-white text-[#111111]'
                }`}
              >
                <span>{cat.icon}</span> <span className="ml-1">{cat.label}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredShips.map((ship) => {
              const qty = getQuantityToBuild(ship.id);
              const affordable = canAfford(ship, qty);
              const maxAfford = calculateMaxAffordable(ship);
              const isSelected = selectedShip?.id === ship.id;

              return (
                <div
                  key={ship.id}
                  onClick={() => setSelectedShip(ship)}
                  className={`border p-4 transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#111111] bg-white ring-2 ring-[#111111]'
                      : 'border-[#cccccc] hover:border-[#111111] bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#666666]">
                          {ship.category} Class
                        </span>
                        <h4 className="text-sm font-bold text-[#111111]">{ship.name}</h4>
                      </div>

                      <span className="px-2 py-0.5 text-xs font-mono font-bold border border-[#111111] bg-[#f8fafc]">
                        In Hangar: {ship.quantity}
                      </span>
                    </div>

                    <p className="text-xs text-[#555555] line-clamp-2 mb-3">
                      {ship.description}
                    </p>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono mb-3 bg-[#f8fafc] p-2 border border-[#e2e8f0]">
                      <div>
                        <span className="text-[#666666] block text-[9px]">Hull</span>
                        <span className="font-semibold text-[#111111]">{ship.structure.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[#666666] block text-[9px]">Shield</span>
                        <span className="font-semibold text-[#111111]">{ship.shield.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[#666666] block text-[9px]">Attack</span>
                        <span className="font-semibold text-[#111111]">{ship.weaponPower.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[#666666] block text-[9px]">Cargo</span>
                        <span className="font-semibold text-[#111111]">{ship.cargoCapacity.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[#666666] block text-[9px]">Speed</span>
                        <span className="font-semibold text-[#111111]">{ship.speed.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[#666666] block text-[9px]">Build Time</span>
                        <span className="font-semibold text-[#111111]">{ship.buildTimeSeconds}s</span>
                      </div>
                    </div>
                  </div>

                  {/* Quantity & Order Bar */}
                  <div className="pt-3 border-t border-[#e2e8f0] space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#666666]">
                      <span>
                        Cost (×{qty}): M {(ship.cost.metal * qty).toLocaleString()} | C{' '}
                        {(ship.cost.crystal * qty).toLocaleString()}
                        {ship.cost.deuterium > 0 && ` | D ${(ship.cost.deuterium * qty).toLocaleString()}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center border border-[#cccccc] bg-white">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSetQuantity(ship.id, Math.max(1, qty - 1));
                          }}
                          className="px-2 py-1 text-xs font-mono hover:bg-[#f1f5f9] cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          max="9999"
                          value={qty}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleSetQuantity(ship.id, parseInt(e.target.value) || 1)}
                          className="w-12 text-center text-xs font-mono outline-none"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSetQuantity(ship.id, qty + 1);
                          }}
                          className="px-2 py-1 text-xs font-mono hover:bg-[#f1f5f9] cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSetQuantity(ship.id, Math.max(1, maxAfford));
                        }}
                        className="px-2 py-1 text-[10px] font-mono border border-[#cccccc] hover:border-[#111111] bg-[#f8fafc] cursor-pointer"
                      >
                        Max ({maxAfford})
                      </button>

                      <button
                        type="button"
                        disabled={!affordable || qty <= 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onBuildShips(ship.id, qty);
                        }}
                        className={`flex-1 py-1.5 text-xs font-mono font-bold transition-colors cursor-pointer border ${
                          !affordable
                            ? 'border-[#cccccc] bg-[#f8fafc] text-[#888888] cursor-not-allowed'
                            : 'border-[#111111] bg-[#111111] text-white hover:bg-black'
                        }`}
                      >
                        {affordable ? `Construct ×${qty}` : 'Need Ore'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Dossier (4 cols) */}
        <div className="lg:col-span-4">
          {selectedShip && (
            <div className="border border-[#111111] bg-white p-5 sticky top-6 space-y-4 font-mono text-xs">
              <div className="border-b border-[#111111] pb-3">
                <span className="text-[10px] text-[#666666] uppercase">NAVAL SPECIFICATION</span>
                <h3 className="text-base font-bold text-[#111111] mt-0.5">{selectedShip.name}</h3>
                <div className="text-xs text-[#666666] mt-1">
                  Active in Hangar: <span className="font-bold text-[#111111]">{selectedShip.quantity} units</span>
                </div>
              </div>

              <div>
                <div className="font-bold text-[#111111] mb-1">Combat Doctrine:</div>
                <p className="text-[#444444] leading-relaxed">{selectedShip.description}</p>
              </div>

              {/* Rapid-Fire Matrix */}
              {Object.keys(selectedShip.rapidfireAgainst).length > 0 && (
                <div className="border border-[#e2e8f0] bg-[#f8fafc] p-3">
                  <div className="font-bold text-[#111111] mb-1.5 flex items-center gap-1.5">
                    <span>⚡</span> RAPID-FIRE MULTIPLIERS
                  </div>
                  <div className="space-y-1 text-[11px]">
                    {Object.entries(selectedShip.rapidfireAgainst).map(([target, rate]) => (
                      <div key={target} className="flex justify-between">
                        <span className="capitalize">{target.replace('_', ' ')}:</span>
                        <span className="font-bold text-[#22c55e]">{rate} shots / round</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Technical Specifications */}
              <div className="border-t border-[#e2e8f0] pt-3">
                <div className="font-bold text-[#111111] mb-2">Technical Telemetry:</div>
                <div className="space-y-1.5">
                  <div className="flex justify-between py-1 border-b border-[#f1f5f9]">
                    <span className="text-[#666666]">Hull Structural Points:</span>
                    <span className="font-bold">{selectedShip.structure.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#f1f5f9]">
                    <span className="text-[#666666]">Deflector Shielding:</span>
                    <span className="font-bold">{selectedShip.shield.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#f1f5f9]">
                    <span className="text-[#666666]">Weapon Cannon Damage:</span>
                    <span className="font-bold">{selectedShip.weaponPower.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#f1f5f9]">
                    <span className="text-[#666666]">Cargo Bay Capacity:</span>
                    <span className="font-bold">{selectedShip.cargoCapacity.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#f1f5f9]">
                    <span className="text-[#666666]">Subspace Velocity:</span>
                    <span className="font-bold">{selectedShip.speed.toLocaleString()} km/s</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#f1f5f9]">
                    <span className="text-[#666666]">Fuel Burn Rate:</span>
                    <span className="font-bold">{selectedShip.fuelConsumption} Deuterium</span>
                  </div>
                  {selectedShip.hangarCapacity && (
                    <div className="flex justify-between py-1 border-b border-[#f1f5f9] text-[#2563eb]">
                      <span>Fighter Hangar Capacity:</span>
                      <span className="font-bold">{selectedShip.hangarCapacity} craft</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
