import React, { useState, useEffect } from 'react';
import { Shield, Landmark, ArrowUpRight, CheckCircle2, TrendingUp, DollarSign } from 'lucide-react';
import { sound } from '../../sound';
import { PlayerResources } from '../../types';

interface BankVaultViewProps {
  resources: PlayerResources;
  onUpdateResources: (res: Partial<PlayerResources>) => void;
}

export const BankVaultView: React.FC<BankVaultViewProps> = ({
  resources,
  onUpdateResources,
}) => {
  const [depositedNaquadah, setDepositedNaquadah] = useState<number>(resources.bankedNaquadah || 50000);
  const [depositInput, setDepositInput] = useState<string>('10000');
  const [withdrawInput, setWithdrawInput] = useState<string>('10000');
  const [vaultLevel, setVaultLevel] = useState<number>(2);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (typeof resources.bankedNaquadah === 'number') {
      setDepositedNaquadah(resources.bankedNaquadah);
    }
  }, [resources.bankedNaquadah]);

  const interestRate = 0.05 + vaultLevel * 0.02; // 7% to 25% per turn
  const maxCapacity = vaultLevel * 250000;

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(depositInput, 10);
    if (isNaN(amount) || amount <= 0) return;

    if (resources.naquadah < amount) {
      sound.play('warning');
      setFeedback('Insufficient liquid Naquadah in reserves.');
      return;
    }

    if (depositedNaquadah + amount > maxCapacity) {
      sound.play('warning');
      setFeedback(`Vault capacity exceeded! Max capacity: ${maxCapacity.toLocaleString()} NQ.`);
      return;
    }

    sound.play('confirm');
    onUpdateResources({
      naquadah: resources.naquadah - amount,
      bankedNaquadah: (resources.bankedNaquadah || 0) + amount,
    });
    setDepositedNaquadah((prev) => prev + amount);
    setFeedback(`Successfully deposited ${amount.toLocaleString()} NQ into secure Imperial Vault.`);
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(withdrawInput, 10);
    if (isNaN(amount) || amount <= 0) return;

    if (depositedNaquadah < amount) {
      sound.play('warning');
      setFeedback('Requested withdrawal exceeds deposited balance.');
      return;
    }

    sound.play('confirm');
    onUpdateResources({
      naquadah: resources.naquadah + amount,
      bankedNaquadah: Math.max(0, (resources.bankedNaquadah || 0) - amount),
    });
    setDepositedNaquadah((prev) => Math.max(0, prev - amount));
    setFeedback(`Successfully withdrew ${amount.toLocaleString()} NQ from Imperial Vault.`);
  };

  const handleUpgradeVault = () => {
    const cost = vaultLevel * 100000;
    if (resources.metal < cost || resources.crystal < cost) {
      sound.play('warning');
      setFeedback(`Insufficient materials to upgrade vault (Requires ${cost.toLocaleString()} Metal & Crystal).`);
      return;
    }

    sound.play('confirm');
    onUpdateResources({
      metal: resources.metal - cost,
      crystal: resources.crystal - cost,
    });
    setVaultLevel(vaultLevel + 1);
    setFeedback(`Imperial Vault upgraded to Level ${vaultLevel + 1}! Capacity and interest rates increased.`);
  };

  return (
    <div id="bank-vault-view" className="space-y-6">
      <div className="border border-[#dedede] bg-white p-6">
        <div className="text-[9px] font-bold text-[#777777] tracking-[1.5px] uppercase mb-1">
          IMPERIAL COMMERCE · SECURE NAQUADAH BANK & VAULT
        </div>
        <h2 className="text-2xl font-bold text-[#111111]">Imperial Bank & Vault System</h2>
        <p className="text-sm text-[#666666] mt-1 max-w-3xl leading-relaxed">
          Deposit liquid Naquadah into high-security planetary vaults to earn compounding interest per turn, protect against plunder during enemy attacks, and fund stellar expansion.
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

      {/* Vault Status Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-[#dedede] bg-white p-4">
          <span className="text-[10px] font-bold text-[#777777] uppercase block">Secured Vault Balance</span>
          <strong className="text-xl font-mono text-[#111111] block mt-1">
            {depositedNaquadah.toLocaleString()} NQ
          </strong>
          <span className="text-[10px] text-[#777777] block mt-1">Max Capacity: {maxCapacity.toLocaleString()} NQ</span>
        </div>
        <div className="border border-[#dedede] bg-white p-4">
          <span className="text-[10px] font-bold text-[#777777] uppercase block">Compounding Interest Rate</span>
          <div className="flex items-center gap-2 mt-1">
            <TrendingUp size={18} className="text-emerald-600" />
            <strong className="text-xl font-mono text-emerald-700">{(interestRate * 100).toFixed(0)}% per Turn</strong>
          </div>
        </div>
        <div className="border border-[#dedede] bg-white p-4">
          <span className="text-[10px] font-bold text-[#777777] uppercase block">Vault Security Level</span>
          <div className="flex items-center gap-2 mt-1">
            <Shield size={18} className="text-[#111111]" />
            <strong className="text-xl font-mono text-[#111111]">Level {vaultLevel}</strong>
          </div>
        </div>
      </div>

      {/* Deposit / Withdraw Forms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Deposit Form */}
        <div className="border border-[#dedede] bg-white p-6 space-y-4">
          <div className="border-b border-[#eeeeee] pb-3">
            <h3 className="font-bold text-sm text-[#111111] uppercase tracking-wider">Deposit Naquadah</h3>
            <span className="text-xs text-[#777777]">Liquid Reserves Available: {resources.naquadah.toLocaleString()} NQ</span>
          </div>

          <form onSubmit={handleDeposit} className="space-y-4 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-[#555555] uppercase tracking-wider mb-2">
                Amount to Deposit
              </label>
              <input
                type="number"
                value={depositInput}
                onChange={(e) => setDepositInput(e.target.value)}
                className="w-full bg-[#fafafa] border border-[#dedede] px-3 py-2.5 font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#111111] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#333333] transition-colors cursor-pointer"
            >
              Secure Deposit →
            </button>
          </form>
        </div>

        {/* Withdraw Form */}
        <div className="border border-[#dedede] bg-white p-6 space-y-4">
          <div className="border-b border-[#eeeeee] pb-3">
            <h3 className="font-bold text-sm text-[#111111] uppercase tracking-wider">Withdraw Naquadah</h3>
            <span className="text-xs text-[#777777]">Secured Balance: {depositedNaquadah.toLocaleString()} NQ</span>
          </div>

          <form onSubmit={handleWithdraw} className="space-y-4 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-[#555555] uppercase tracking-wider mb-2">
                Amount to Withdraw
              </label>
              <input
                type="number"
                value={withdrawInput}
                onChange={(e) => setWithdrawInput(e.target.value)}
                className="w-full bg-[#fafafa] border border-[#dedede] px-3 py-2.5 font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#111111] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#333333] transition-colors cursor-pointer"
            >
              Withdraw to Liquid Reserves →
            </button>
          </form>
        </div>
      </div>

      {/* Vault Upgrade Banner */}
      <div className="border border-[#dedede] bg-white p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-sm text-[#111111] uppercase tracking-wider">Upgrade Imperial Vault Security</h3>
          <p className="text-xs text-[#666666] mt-0.5">
            Cost: {(vaultLevel * 100000).toLocaleString()} Metal & Crystal · Increases Max Capacity & Interest Yield
          </p>
        </div>
        <button
          type="button"
          onClick={handleUpgradeVault}
          className="px-6 py-3 bg-[#111111] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#333333] transition-colors cursor-pointer"
        >
          Upgrade Vault Lv. {vaultLevel + 1} →
        </button>
      </div>
    </div>
  );
};
