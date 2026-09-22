import React, { useState } from 'react';
import { Disc, Radio, Shield, Zap, ArrowUpRight, CheckCircle2, Globe, Sparkles } from 'lucide-react';
import { sound } from '../../sound';
import { STARGATE_NETWORK, StargateAddress } from '../../stargateData';
import { PlayerResources } from '../../types';

interface StargateNetworkViewProps {
  resources: PlayerResources;
  onUpdateResources: (res: Partial<PlayerResources>) => void;
}

export const StargateNetworkView: React.FC<StargateNetworkViewProps> = ({
  resources,
  onUpdateResources,
}) => {
  const [gates, setGates] = useState<StargateAddress[]>(STARGATE_NETWORK);
  const [selectedGateId, setSelectedGateId] = useState<string>(gates[0]?.id || '');
  const [dialingSequence, setDialingSequence] = useState<string[]>([]);
  const [isDialing, setIsDialing] = useState<boolean>(false);
  const [activeWormhole, setActiveWormhole] = useState<string | null>('sg_atlantis');
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeGate = gates.find((g) => g.id === selectedGateId) || gates[0];

  const handleDialChevron = (symbol: string) => {
    if (isDialing) return;
    sound.play('click');
    if (dialingSequence.length < 7) {
      const nextSeq = [...dialingSequence, symbol];
      setDialingSequence(nextSeq);
      if (nextSeq.length === 7) {
        // Trigger Dialing
        executeDial(activeGate, nextSeq);
      }
    }
  };

  const executeDial = (target: StargateAddress, seq: string[]) => {
    setIsDialing(true);
    sound.play('confirm');
    setFeedback(`Engaging DHD chevrons for ${target.name}...`);

    setTimeout(() => {
      setIsDialing(false);
      setActiveWormhole(target.id);
      setGates(
        gates.map((g) =>
          g.id === target.id ? { ...g, status: 'connected' } : g
        )
      );
      setFeedback(`Wormhole established with ${target.name}! Event horizon stable.`);
      setDialingSequence([]);
    }, 2500);
  };

  const handleSendSGTeam = () => {
    if (!activeWormhole) return;
    if (resources.attackTurns < 1) {
      sound.play('warning');
      setFeedback('Insufficient attack turns to dispatch an SG Reconnaissance Unit (Requires 1 Turn).');
      return;
    }

    const gate = gates.find((g) => g.id === activeWormhole);
    const lootNaq = Math.floor(Math.random() * 25000 + 15000);
    const lootCrystal = Math.floor(Math.random() * 15000 + 8000);

    sound.play('success');
    onUpdateResources({
      attackTurns: resources.attackTurns - 1,
      naquadah: resources.naquadah + lootNaq,
      crystal: (resources.crystal ?? 0) + lootCrystal,
    });
    setFeedback(`SG-1 Reconnaissance Unit returned through the gate from ${gate?.name || 'the off-world planet'}! Recovered ${lootNaq.toLocaleString()} Naquadah and ${lootCrystal.toLocaleString()} Crystal.`);
  };

  const handleDisconnect = () => {
    sound.play('click');
    setActiveWormhole(null);
    setGates(gates.map((g) => ({ ...g, status: 'offline' })));
    setFeedback('Iris closed. Stargate wormhole disconnected safely.');
  };

  return (
    <div id="stargate-network-view" className="space-y-6">
      <div className="border border-[#dedede] bg-white p-6">
        <div className="text-[9px] font-bold text-[#777777] tracking-[1.5px] uppercase mb-1">
          ANCIENT STARGATE & JUMP GATE NETWORK · SUB-SPACE WORMHOLES
        </div>
        <h2 className="text-2xl font-bold text-[#111111]">Stargate & Interstellar Jump Gates</h2>
        <p className="text-sm text-[#666666] mt-1 max-w-3xl leading-relaxed">
          Dial DHD addresses across the Milky Way, Pegasus, and Universe galaxies, engage wormhole event horizons, and manage instantaneous interstellar jump gate transit nodes.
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

      {/* Wormhole Status Banner */}
      <div className={`p-6 border flex items-center justify-between ${activeWormhole ? 'bg-blue-50 border-blue-300' : 'bg-white border-[#dedede]'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${activeWormhole ? 'bg-blue-600 animate-pulse' : 'bg-neutral-400'}`}>
            Ω
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#777777] uppercase block">Gate Network Status</span>
            <strong className="text-base font-bold text-[#111111]">
              {activeWormhole ? `Wormhole Active · Connected to ${gates.find(g => g.id === activeWormhole)?.name}` : 'Stargate Offline (Iris Closed)'}
            </strong>
          </div>
        </div>

        {activeWormhole && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSendSGTeam}
              className="px-3.5 py-2 bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider hover:bg-emerald-800 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles size={13} />
              <span>Deploy SG Team (1 Turn)</span>
            </button>
            <button
              type="button"
              onClick={handleDisconnect}
              className="px-3.5 py-2 bg-rose-600 text-white font-bold text-xs uppercase tracking-wider hover:bg-rose-700 transition-colors cursor-pointer"
            >
              Close Iris ✕
            </button>
          </div>
        )}
      </div>

      {/* Gates Selector & DHD Dialing Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 border border-[#dedede] bg-white p-6 space-y-4">
          <div className="border-b border-[#eeeeee] pb-3">
            <h3 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
              Stargate Address Book ({gates.length})
            </h3>
            <span className="text-xs text-[#777777]">Select gate to dial via DHD</span>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {gates.map((g) => {
              const isSelected = g.id === activeGate?.id;
              const isConnected = g.id === activeWormhole;
              return (
                <div
                  key={g.id}
                  onClick={() => {
                    sound.play('click');
                    setSelectedGateId(g.id);
                  }}
                  className={`p-3.5 border cursor-pointer transition-colors flex items-center justify-between ${
                    isSelected ? 'bg-[#111111] text-white border-[#111111]' : 'bg-[#fafafa] border-[#dedede] hover:border-[#111111]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Globe size={15} className={isSelected ? 'text-white' : 'text-[#777777]'} />
                      <strong className="text-xs font-bold">{g.name}</strong>
                    </div>
                    <div className={`text-[10px] mt-0.5 font-mono ${isSelected ? 'text-neutral-300' : 'text-[#777777]'}`}>
                      Galaxy: {g.galaxy} · {g.securityLevel}
                    </div>
                  </div>
                  <div className={`text-right font-mono text-xs font-bold ${isConnected ? 'text-blue-400' : 'text-[#777777]'}`}>
                    {isConnected ? 'CONNECTED' : g.status.toUpperCase()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* DHD Dialing Terminal */}
        {activeGate && (
          <div className="lg:col-span-7 border border-[#dedede] bg-white p-6 space-y-6">
            <div className="border-b border-[#eeeeee] pb-4">
              <span className="text-[10px] font-mono text-[#777777] uppercase tracking-widest">
                DIAL-HOME DEVICE (DHD) TERMINAL
              </span>
              <h3 className="text-xl font-bold text-[#111111] mt-0.5">{activeGate.name}</h3>
              <p className="text-xs text-[#666666] mt-1 leading-relaxed">{activeGate.description}</p>
            </div>

            <div className="bg-[#fafafa] p-4 border border-[#dedede] space-y-3">
              <span className="text-[10px] font-bold text-[#777777] uppercase block">Chevron Sequence ({dialingSequence.length}/7)</span>
              <div className="flex gap-2 min-h-[40px] items-center">
                {dialingSequence.length === 0 ? (
                  <span className="text-xs text-[#999999] font-mono italic">Awaiting chevron inputs...</span>
                ) : (
                  dialingSequence.map((sym, idx) => (
                    <span key={idx} className="w-8 h-8 bg-[#111111] text-white font-mono text-sm font-bold flex items-center justify-center animate-bounce">
                      {sym}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Glyph Buttons */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#111111] uppercase tracking-wider">Select Glyphs to Dial</span>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
                {['♄', '♃', '♂', '♀', '☿', '☉', '♅', '♆', '♁', '☽'].map((sym, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isDialing}
                    onClick={() => handleDialChevron(sym)}
                    className="h-12 bg-[#fafafa] border border-[#dedede] text-xl font-bold text-[#111111] hover:border-[#111111] hover:bg-neutral-100 transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center"
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={isDialing}
              onClick={() => executeDial(activeGate, ['♄', '♃', '♂', '♀', '☿', '☉', '♅'])}
              className="w-full py-3 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#333333] transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              <Zap size={15} />
              <span>{isDialing ? 'Dialing Chevrons...' : `Engage Wormhole to ${activeGate.name} →`}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
