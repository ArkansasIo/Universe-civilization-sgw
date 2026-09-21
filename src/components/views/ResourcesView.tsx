import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { sound } from '../../sound';
import { PlayerProfile, PlayerResources, Race } from '../../types';
import { RACES } from '../../gameData';

interface ResourcesViewProps {
  profile: PlayerProfile;
  resources: PlayerResources;
  bankCapacity: number;
  onDeposit: (amount: number) => { success: boolean; message: string };
  onWithdraw: (amount: number) => { success: boolean; message: string };
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({
  profile,
  resources,
  bankCapacity,
  onDeposit,
  onWithdraw,
}) => {
  const [depositAmount, setDepositAmount] = useState<string>('');
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const currentRace = RACES.find((r) => r.id === profile.race);
  const vaultName = currentRace?.bankName || 'Planetary Vault';

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseInt(depositAmount, 10);
    if (isNaN(amt) || amt <= 0) return;

    const result = onDeposit(amt);
    if (result.success) {
      sound.play('confirm');
      setFeedback({ type: 'success', text: result.message });
      setDepositAmount('');
    } else {
      sound.play('warning');
      setFeedback({ type: 'error', text: result.message });
    }
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseInt(withdrawAmount, 10);
    if (isNaN(amt) || amt <= 0) return;

    const result = onWithdraw(amt);
    if (result.success) {
      sound.play('confirm');
      setFeedback({ type: 'success', text: result.message });
      setWithdrawAmount('');
    } else {
      sound.play('warning');
      setFeedback({ type: 'error', text: result.message });
    }
  };

  const fillDeposit = (fraction: number) => {
    const spaceLeft = Math.max(0, bankCapacity - resources.bankedNaquadah);
    const maxPoss = Math.min(resources.naquadah, spaceLeft);
    setDepositAmount(String(Math.floor(maxPoss * fraction)));
  };

  const fillWithdraw = (fraction: number) => {
    setWithdrawAmount(String(Math.floor(resources.bankedNaquadah * fraction)));
  };

  const capacityPct = Math.min(100, Math.round((resources.bankedNaquadah / bankCapacity) * 100));

  return (
    <div id="resources-view" className="space-y-6">
      {/* View Header */}
      <div className="border border-[#dedede] bg-white p-6">
        <div className="text-[9px] font-bold text-[#777777] tracking-[1.5px] uppercase mb-1">
          FINANCIAL LOGISTICS · {vaultName.toUpperCase()}
        </div>
        <h2 className="text-2xl font-bold text-[#111111]">Naquadah Banking & Vault</h2>
        <p className="text-sm text-[#666666] mt-1 max-w-2xl leading-relaxed">
          Banked Naquadah is shielded from enemy plunder and raids. Unprotected Naquadah stored outside
          your vault can be looted by enemy commanders during orbital strikes.
        </p>
      </div>

      {/* Notice Message */}
      {feedback && (
        <div
          className={`p-4 border flex items-center justify-between text-xs font-semibold ${
            feedback.type === 'success'
              ? 'bg-[#fafafa] border-[#111111] text-[#111111] border-l-4'
              : 'bg-[#fff5f5] border-[#dc2626] text-[#dc2626] border-l-4'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[#888888] hover:text-[#111111] ml-4 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Vault Status Card */}
      <div className="border border-[#dedede] bg-white p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#eeeeee] pb-4 mb-4">
          <div>
            <span className="text-[10px] font-bold text-[#777777] uppercase tracking-wider">
              Protected Storage
            </span>
            <h3 className="text-lg font-bold text-[#111111] font-mono">
              {resources.bankedNaquadah.toLocaleString()} / {bankCapacity.toLocaleString()} Naquadah
            </h3>
          </div>
          <span className="px-3 py-1 bg-[#fafafa] border border-[#dedede] text-xs font-mono font-bold text-[#111111]">
            {capacityPct}% Capacity
          </span>
        </div>

        <div className="w-full h-3 bg-[#eeeeee] mb-2">
          <div
            className={`h-full transition-all duration-300 ${
              capacityPct >= 90 ? 'bg-[#dc2626]' : 'bg-[#111111]'
            }`}
            style={{ width: `${capacityPct}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] text-[#777777]">
          <span>0 Naquadah</span>
          <span>Max Capacity: {bankCapacity.toLocaleString()}</span>
        </div>
      </div>

      {/* Deposit and Withdraw Forms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Deposit */}
        <div className="border border-[#dedede] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#eeeeee] pb-3">
            <ArrowDownLeft size={18} className="text-[#111111]" />
            <h3 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
              Deposit to {vaultName}
            </h3>
          </div>
          <p className="text-xs text-[#666666]">
            Transfer liquid Naquadah from your active wallet into the secure vault.
          </p>

          <form onSubmit={handleDepositSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-[#555555] mb-1">
                Deposit Amount (Available: {resources.naquadah.toLocaleString()})
              </label>
              <input
                type="number"
                min="1"
                max={resources.naquadah}
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                placeholder="Enter Naquadah amount"
                className="w-full border border-[#cccccc] px-3 py-2 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fillDeposit(0.25)}
                className="flex-1 py-1.5 border border-[#dedede] text-[11px] text-[#555555] hover:border-[#111111] transition-colors"
              >
                25%
              </button>
              <button
                type="button"
                onClick={() => fillDeposit(0.5)}
                className="flex-1 py-1.5 border border-[#dedede] text-[11px] text-[#555555] hover:border-[#111111] transition-colors"
              >
                50%
              </button>
              <button
                type="button"
                onClick={() => fillDeposit(1.0)}
                className="flex-1 py-1.5 border border-[#dedede] text-[11px] text-[#555555] hover:border-[#111111] transition-colors"
              >
                Max
              </button>
            </div>

            <button
              type="submit"
              id="submit-deposit-btn"
              disabled={resources.naquadah <= 0}
              className="w-full py-2.5 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#333333] transition-colors disabled:opacity-50 cursor-pointer"
            >
              Transfer to Vault →
            </button>
          </form>
        </div>

        {/* Withdraw */}
        <div className="border border-[#dedede] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#eeeeee] pb-3">
            <ArrowUpRight size={18} className="text-[#111111]" />
            <h3 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
              Withdraw from {vaultName}
            </h3>
          </div>
          <p className="text-xs text-[#666666]">
            Withdraw Naquadah into your active balance to fund military training, technologies, or weapons.
          </p>

          <form onSubmit={handleWithdrawSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-[#555555] mb-1">
                Withdraw Amount (Vault: {resources.bankedNaquadah.toLocaleString()})
              </label>
              <input
                type="number"
                min="1"
                max={resources.bankedNaquadah}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="Enter Naquadah amount"
                className="w-full border border-[#cccccc] px-3 py-2 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fillWithdraw(0.25)}
                className="flex-1 py-1.5 border border-[#dedede] text-[11px] text-[#555555] hover:border-[#111111] transition-colors"
              >
                25%
              </button>
              <button
                type="button"
                onClick={() => fillWithdraw(0.5)}
                className="flex-1 py-1.5 border border-[#dedede] text-[11px] text-[#555555] hover:border-[#111111] transition-colors"
              >
                50%
              </button>
              <button
                type="button"
                onClick={() => fillWithdraw(1.0)}
                className="flex-1 py-1.5 border border-[#dedede] text-[11px] text-[#555555] hover:border-[#111111] transition-colors"
              >
                Max
              </button>
            </div>

            <button
              type="submit"
              id="submit-withdraw-btn"
              disabled={resources.bankedNaquadah <= 0}
              className="w-full py-2.5 border border-[#111111] text-[#111111] text-xs font-bold uppercase tracking-wider hover:bg-[#f5f5f5] transition-colors disabled:opacity-50 cursor-pointer"
            >
              Withdraw to Wallet →
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
