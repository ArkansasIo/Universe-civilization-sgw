import React, { useState } from 'react';
import {
  ShoppingBag,
  Sparkles,
  Shield,
  Zap,
  Gift,
  Clock,
  CheckCircle2,
  Lock,
  ChevronRight,
  Award,
  Crown,
  Star,
  Package,
} from 'lucide-react';
import { sound } from '../../sound';
import { StoreItem, BattlePassTier, BattlePassQuest, BattlePassState, PlayerResources } from '../../types';
import {
  INITIAL_STORE_ITEMS,
  INITIAL_BATTLE_PASS_TIERS,
  INITIAL_BATTLE_PASS_QUESTS,
  INITIAL_BATTLE_PASS_STATE,
} from '../../storeBattlePassData';

interface StoreBattlePassViewProps {
  resources: PlayerResources;
  onUpdateResources: (res: Partial<PlayerResources>) => void;
  defaultTab?: 'store' | 'battlepass';
}

export const StoreBattlePassView: React.FC<StoreBattlePassViewProps> = ({
  resources,
  onUpdateResources,
  defaultTab = 'store',
}) => {
  const [activeTab, setActiveTab] = useState<'store' | 'battlepass'>(defaultTab);
  const [storeCategory, setStoreCategory] = useState<'all' | 'officer' | 'booster' | 'relic' | 'cosmetic'>('all');
  
  // Local state with persistence
  const [storeItems, setStoreItems] = useState<StoreItem[]>(() => {
    try {
      const saved = localStorage.getItem('uc_state_store_items');
      return saved ? JSON.parse(saved) : INITIAL_STORE_ITEMS;
    } catch {
      return INITIAL_STORE_ITEMS;
    }
  });

  const [passState, setPassState] = useState<BattlePassState>(() => {
    try {
      const saved = localStorage.getItem('uc_state_bp_state');
      return saved ? JSON.parse(saved) : INITIAL_BATTLE_PASS_STATE;
    } catch {
      return INITIAL_BATTLE_PASS_STATE;
    }
  });

  const [tiers, setTiers] = useState<BattlePassTier[]>(() => {
    try {
      const saved = localStorage.getItem('uc_state_bp_tiers');
      return saved ? JSON.parse(saved) : INITIAL_BATTLE_PASS_TIERS;
    } catch {
      return INITIAL_BATTLE_PASS_TIERS;
    }
  });

  const [quests, setQuests] = useState<BattlePassQuest[]>(() => {
    try {
      const saved = localStorage.getItem('uc_state_bp_quests');
      return saved ? JSON.parse(saved) : INITIAL_BATTLE_PASS_QUESTS;
    } catch {
      return INITIAL_BATTLE_PASS_QUESTS;
    }
  });

  const [questFilter, setQuestFilter] = useState<'all' | 'daily' | 'weekly' | 'milestone'>('all');
  const [notification, setNotification] = useState<{ type: 'success' | 'warning'; text: string } | null>(null);
  const [dailyClaimed, setDailyClaimed] = useState<boolean>(false);

  const darkMatterBalance = resources.darkMatter ?? 2500;

  const showNotification = (type: 'success' | 'warning', text: string) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 5000);
  };

  // Buy Item Handler
  const handleBuyItem = (item: StoreItem) => {
    if (item.currency === 'darkMatter') {
      if (darkMatterBalance < item.price) {
        sound.play('warning');
        showNotification('warning', `Insufficient Dark Matter! Need ${item.price.toLocaleString()} DM.`);
        return;
      }
      // Deduct Dark Matter
      const newDm = darkMatterBalance - item.price;
      onUpdateResources({ darkMatter: newDm });

      // Apply bonuses
      if (item.id === 'naquadah_warp_cache') {
        onUpdateResources({ naquadah: resources.naquadah + 500000 });
      } else if (item.id === 'energy_core_instant') {
        onUpdateResources({ energy: resources.energy + 10000 });
      }

      // Mark purchased or increment owned
      const updated = storeItems.map((si) => {
        if (si.id === item.id) {
          return {
            ...si,
            purchased: si.category === 'officer' || si.category === 'cosmetic' ? true : si.purchased,
            quantityOwned: (si.quantityOwned || 0) + 1,
          };
        }
        return si;
      });

      setStoreItems(updated);
      localStorage.setItem('uc_state_store_items', JSON.stringify(updated));
      sound.play('confirm');
      showNotification('success', `Acquired ${item.name}! Applied bonus: ${item.bonusEffect}`);
    }
  };

  // Claim Daily Free Gift
  const handleClaimDailyGift = () => {
    if (dailyClaimed) return;
    const bonusDm = 250;
    const bonusNaq = 100000;
    onUpdateResources({
      darkMatter: darkMatterBalance + bonusDm,
      naquadah: resources.naquadah + bonusNaq,
    });
    setDailyClaimed(true);
    sound.play('success');
    showNotification('success', `Daily Stargate Supply Cache Claimed! Received +${bonusDm} Dark Matter & +${bonusNaq.toLocaleString()} Naquadah!`);
  };

  // Unlock Elite Battle Pass
  const handleUnlockElitePass = () => {
    const cost = 2000;
    if (darkMatterBalance < cost) {
      sound.play('warning');
      showNotification('warning', `Unlocking the Elite Conquest Pass requires 2,000 Dark Matter.`);
      return;
    }
    onUpdateResources({ darkMatter: darkMatterBalance - cost });
    const newPass = { ...passState, hasElitePass: true };
    setPassState(newPass);
    localStorage.setItem('uc_state_bp_state', JSON.stringify(newPass));
    sound.play('success');
    showNotification('success', 'Elite Battle Pass Activated! All VIP Track Rewards are now unlocked!');
  };

  // Claim Tier Reward
  const handleClaimTier = (level: number, type: 'free' | 'elite') => {
    const tier = tiers.find((t) => t.level === level);
    if (!tier) return;

    if (passState.currentLevel < level) {
      sound.play('warning');
      showNotification('warning', `Battle Pass Tier ${level} not yet reached! Earn more XP.`);
      return;
    }

    if (type === 'elite' && !passState.hasElitePass) {
      sound.play('warning');
      showNotification('warning', 'Elite Pass required to claim VIP track rewards.');
      return;
    }

    const reward = type === 'free' ? tier.freeReward : tier.eliteReward;
    
    // Apply reward
    if (reward.type === 'resource' || reward.type === 'currency') {
      if (reward.name.includes('Naquadah')) {
        onUpdateResources({ naquadah: resources.naquadah + reward.quantity });
      } else if (reward.name.includes('Metal')) {
        onUpdateResources({ metal: resources.metal + reward.quantity });
      }
    } else if (reward.type === 'darkMatter') {
      onUpdateResources({ darkMatter: darkMatterBalance + reward.quantity });
    } else if (reward.type === 'ship' || reward.type === 'titanShip') {
      onUpdateResources({ superUnits: (resources.superUnits || 0) + reward.quantity });
    }

    const updatedTiers = tiers.map((t) => {
      if (t.level === level) {
        return {
          ...t,
          claimedFree: type === 'free' ? true : t.claimedFree,
          claimedElite: type === 'elite' ? true : t.claimedElite,
        };
      }
      return t;
    });

    setTiers(updatedTiers);
    localStorage.setItem('uc_state_bp_tiers', JSON.stringify(updatedTiers));
    sound.play('confirm');
    showNotification('success', `Claimed Tier ${level} ${type === 'elite' ? 'Elite' : 'Free'} Reward: ${reward.name}!`);
  };

  // Claim All Available Rewards
  const handleClaimAll = () => {
    let claimedCount = 0;
    let bonusDm = 0;
    let bonusNaq = 0;

    const updatedTiers = tiers.map((t) => {
      let cFree = t.claimedFree;
      let cElite = t.claimedElite;

      if (passState.currentLevel >= t.level && !cFree) {
        cFree = true;
        claimedCount++;
        if (t.freeReward.name.includes('Naquadah')) bonusNaq += t.freeReward.quantity;
      }
      if (passState.currentLevel >= t.level && passState.hasElitePass && !cElite) {
        cElite = true;
        claimedCount++;
        if (t.eliteReward.type === 'darkMatter') bonusDm += t.eliteReward.quantity;
      }

      return { ...t, claimedFree: cFree, claimedElite: cElite };
    });

    if (claimedCount === 0) {
      showNotification('warning', 'No uncollected rewards available right now.');
      return;
    }

    onUpdateResources({
      naquadah: resources.naquadah + bonusNaq,
      darkMatter: darkMatterBalance + bonusDm,
    });

    setTiers(updatedTiers);
    localStorage.setItem('uc_state_bp_tiers', JSON.stringify(updatedTiers));
    sound.play('success');
    showNotification('success', `Claimed ${claimedCount} rewards in batch! Added +${bonusNaq.toLocaleString()} Naq & +${bonusDm} DM.`);
  };

  // Claim Quest XP
  const handleClaimQuest = (quest: BattlePassQuest) => {
    if (!quest.completed || quest.claimed) return;

    const newXp = passState.currentXp + quest.xpReward;
    let newLevel = passState.currentLevel;
    let newXpToNext = passState.xpToNextLevel;

    if (newXp >= newXpToNext) {
      newLevel += 1;
    }

    const newPassState = {
      ...passState,
      currentLevel: newLevel,
      currentXp: newXp % newXpToNext,
      totalXpEarned: passState.totalXpEarned + quest.xpReward,
    };

    const updatedQuests = quests.map((q) => (q.id === quest.id ? { ...q, claimed: true } : q));

    setPassState(newPassState);
    setQuests(updatedQuests);
    localStorage.setItem('uc_state_bp_state', JSON.stringify(newPassState));
    localStorage.setItem('uc_state_bp_quests', JSON.stringify(updatedQuests));

    sound.play('research');
    showNotification('success', `Completed "${quest.title}"! Received +${quest.xpReward} Battle Pass XP!`);
  };

  const filteredStoreItems = storeCategory === 'all'
    ? storeItems
    : storeItems.filter((i) => i.category === storeCategory);

  const filteredQuests = questFilter === 'all'
    ? quests
    : quests.filter((q) => q.type === questFilter);

  return (
    <div id="store-battlepass-view" className="space-y-6">
      {/* Header Banner */}
      <div className="border border-[#dedede] bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[9px] font-bold text-[#777777] tracking-[1.5px] uppercase mb-1">
            IMPERIAL COMMERCE & CONQUEST ARCHIVE
          </div>
          <h2 className="text-2xl font-bold text-[#111111] flex items-center gap-3">
            <span>Galactic Store & Season Battle Pass</span>
            <span className="text-xs bg-[#111111] text-white px-2.5 py-0.5 font-mono uppercase">
              Season 1 Active
            </span>
          </h2>
          <p className="text-sm text-[#666666] mt-1 max-w-2xl leading-relaxed">
            Acquire specialized fleet officers, resource overdrive stims, and unlock 50 tiers of elite warship
            blueprints, dark matter caches, and cosmic relics.
          </p>
        </div>

        {/* Currency Pill */}
        <div className="flex items-center gap-4 bg-[#fafafa] border border-[#dedede] p-3 font-mono">
          <div className="text-right">
            <span className="text-[10px] font-bold text-[#777777] block uppercase">Dark Matter Reserves</span>
            <span className="text-lg font-bold text-[#111111] flex items-center gap-1.5 justify-end">
              <span>🌌</span>
              <span>{darkMatterBalance.toLocaleString()} DM</span>
            </span>
          </div>
          <button
            type="button"
            onClick={handleClaimDailyGift}
            disabled={dailyClaimed}
            className={`px-3 py-2 text-xs font-bold uppercase transition-colors flex items-center gap-1.5 cursor-pointer ${
              dailyClaimed
                ? 'bg-[#eeeeee] text-[#888888] cursor-not-allowed'
                : 'bg-[#111111] text-white hover:bg-[#333333]'
            }`}
          >
            <Gift size={13} />
            <span>{dailyClaimed ? 'Claimed Today' : 'Daily Cache (+250 DM)'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Notice */}
      {notification && (
        <div
          className={`p-4 border text-xs font-semibold flex justify-between items-center ${
            notification.type === 'success'
              ? 'bg-[#fafafa] border-[#111111] text-[#111111] border-l-4'
              : 'bg-[#fff5f5] border-[#dc2626] text-[#dc2626] border-l-4'
          }`}
        >
          <span>{notification.text}</span>
          <button type="button" onClick={() => setNotification(null)} className="font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Main Tab Switcher */}
      <div className="flex border-b border-[#dedede] gap-2">
        <button
          type="button"
          onClick={() => {
            sound.play('click');
            setActiveTab('store');
          }}
          className={`px-6 py-3 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === 'store'
              ? 'border-[#111111] text-[#111111] bg-white font-black'
              : 'border-transparent text-[#777777] hover:text-[#111111]'
          }`}
        >
          <ShoppingBag size={14} />
          <span>In-Game Galactic Store</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.play('click');
            setActiveTab('battlepass');
          }}
          className={`px-6 py-3 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === 'battlepass'
              ? 'border-[#111111] text-[#111111] bg-white font-black'
              : 'border-transparent text-[#777777] hover:text-[#111111]'
          }`}
        >
          <Crown size={14} />
          <span>Conquest Battle Pass (Season 1)</span>
          <span className="ml-1 px-1.5 py-0.5 bg-[#f0f0f0] text-[#111111] text-[10px] rounded">
            Lvl {passState.currentLevel}
          </span>
        </button>
      </div>

      {/* ============================================================ */}
      {/* STORE VIEW */}
      {/* ============================================================ */}
      {activeTab === 'store' && (
        <div className="space-y-6">
          {/* Subcategory Filter */}
          <div className="flex flex-wrap gap-2 items-center justify-between border border-[#dedede] bg-white p-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-[#777777] uppercase mr-2">Department:</span>
              {(['all', 'officer', 'booster', 'relic', 'cosmetic'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStoreCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-bold uppercase transition-colors ${
                    storeCategory === cat
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#f5f5f5] text-[#555555] hover:bg-[#e5e5e5]'
                  }`}
                >
                  {cat === 'all' ? 'All Catalog' : `${cat}s`}
                </button>
              ))}
            </div>

            <div className="text-xs text-[#666666]">
              Showing {filteredStoreItems.length} Imperial Assets
            </div>
          </div>

          {/* Item Catalog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredStoreItems.map((item) => {
              const canAfford = darkMatterBalance >= item.price;
              const isOfficer = item.category === 'officer';
              const isOwned = item.purchased;

              return (
                <div
                  key={item.id}
                  className={`border bg-white p-5 flex flex-col justify-between transition-shadow hover:shadow-sm ${
                    isOwned ? 'border-[#111111] bg-[#fafafa]' : 'border-[#dedede]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{item.icon}</span>
                        <div>
                          <span className="text-[9px] font-bold text-[#888888] uppercase tracking-wider block">
                            {item.category}
                          </span>
                          <h3 className="font-bold text-sm text-[#111111]">{item.name}</h3>
                        </div>
                      </div>
                      {item.durationDays && (
                        <span className="text-[10px] font-mono bg-[#f0f0f0] text-[#555555] px-2 py-0.5 font-bold">
                          {item.durationDays}d Duration
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#666666] mb-3 leading-relaxed">{item.description}</p>

                    <div className="bg-[#fafafa] border border-[#eeeeee] p-2.5 mb-4 text-xs font-semibold text-[#111111]">
                      <span className="text-[10px] text-[#777777] block uppercase">Strategic Bonus:</span>
                      {item.bonusEffect}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#eeeeee] flex items-center justify-between">
                    <div className="font-mono">
                      <span className="text-xs font-bold text-[#111111]">
                        {item.price.toLocaleString()} DM
                      </span>
                      {item.quantityOwned !== undefined && (
                        <span className="text-[10px] text-[#888888] block">Owned: {item.quantityOwned}</span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBuyItem(item)}
                      disabled={isOwned && isOfficer}
                      className={`px-4 py-2 text-xs font-bold uppercase transition-colors flex items-center gap-1.5 cursor-pointer ${
                        isOwned && isOfficer
                          ? 'bg-[#16a34a] text-white cursor-default'
                          : canAfford
                          ? 'bg-[#111111] text-white hover:bg-[#333333]'
                          : 'border border-[#dedede] text-[#999999] cursor-not-allowed'
                      }`}
                    >
                      {isOwned && isOfficer ? (
                        <>
                          <CheckCircle2 size={13} />
                          <span>Active Officer</span>
                        </>
                      ) : (
                        <span>Requisition →</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* BATTLE PASS VIEW */}
      {/* ============================================================ */}
      {activeTab === 'battlepass' && (
        <div className="space-y-6">
          {/* Season Pass Hero Card */}
          <div className="border border-[#dedede] bg-white p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 bg-amber-500 text-black text-[10px] font-black uppercase tracking-wider">
                    {passState.seasonName}
                  </span>
                  <span className="text-xs text-[#777777] font-mono">
                    ⏳ {passState.daysRemaining} Days Remaining
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#111111]">
                  Current Season Rank: Tier {passState.currentLevel} / 50
                </h3>
                <p className="text-xs text-[#666666] mt-1 max-w-xl">
                  Progress through military engagements, expeditions, and mining missions to earn Season XP.
                  Unlock heavy cruisers, titan blueprints, and dark matter caches.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleClaimAll}
                  className="px-4 py-2.5 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#333333] transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Award size={14} />
                  <span>Claim All Available</span>
                </button>

                {!passState.hasElitePass ? (
                  <button
                    type="button"
                    onClick={handleUnlockElitePass}
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-black text-xs font-black uppercase tracking-wider hover:brightness-110 transition-all flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Crown size={14} />
                    <span>Unlock VIP Elite Pass (2,000 DM)</span>
                  </button>
                ) : (
                  <div className="px-4 py-2 bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-amber-600" />
                    <span>VIP Elite Pass Activated ★</span>
                  </div>
                )}
              </div>
            </div>

            {/* XP Progress Bar */}
            <div className="mt-6 pt-4 border-t border-[#eeeeee]">
              <div className="flex justify-between text-xs font-mono mb-1.5">
                <span className="font-bold text-[#111111]">Tier {passState.currentLevel} Progress</span>
                <span className="text-[#666666]">
                  {passState.currentXp.toLocaleString()} / {passState.xpToNextLevel.toLocaleString()} XP
                  ({Math.round((passState.currentXp / passState.xpToNextLevel) * 100)}%)
                </span>
              </div>
              <div className="w-full h-3 bg-[#eeeeee] overflow-hidden">
                <div
                  className="h-full bg-[#111111] transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((passState.currentXp / passState.xpToNextLevel) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Tiers Scrollable List */}
          <div className="border border-[#dedede] bg-white p-6">
            <div className="border-b border-[#eeeeee] pb-4 mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
                  Season 1 Reward Matrix (Tiers 1 - 50)
                </h3>
                <p className="text-xs text-[#777777] mt-0.5">
                  Free track unlocks automatically for all commanders. VIP track unlocks with the Elite Pass.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#e5e5e5] inline-block" /> Free Track
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-amber-500 inline-block" /> VIP Elite Track
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {tiers.map((tier) => {
                const isUnlocked = passState.currentLevel >= tier.level;

                return (
                  <div
                    key={tier.level}
                    className={`border p-4 transition-all ${
                      isUnlocked
                        ? 'border-[#111111] bg-white shadow-xs'
                        : 'border-[#dedede] bg-[#fafafa] opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2 mb-3">
                      <span className="text-xs font-black font-mono text-[#111111]">
                        TIER {tier.level}
                      </span>
                      <span className="text-[10px] text-[#888888] font-mono">
                        {tier.requiredXp.toLocaleString()} XP
                      </span>
                    </div>

                    {/* Free Track Item */}
                    <div className="p-2.5 bg-[#fafafa] border border-[#eeeeee] mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{tier.freeReward.icon}</span>
                        <div>
                          <span className="text-[9px] font-bold text-[#888888] block uppercase">Free Reward</span>
                          <span className="text-xs font-bold text-[#111111]">{tier.freeReward.name}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleClaimTier(tier.level, 'free')}
                        disabled={!isUnlocked || tier.claimedFree}
                        className={`px-2.5 py-1 text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                          tier.claimedFree
                            ? 'bg-[#16a34a] text-white cursor-default'
                            : isUnlocked
                            ? 'bg-[#111111] text-white hover:bg-[#333333]'
                            : 'bg-[#eeeeee] text-[#aaaaaa] cursor-not-allowed'
                        }`}
                      >
                        {tier.claimedFree ? 'Claimed' : 'Claim'}
                      </button>
                    </div>

                    {/* Elite VIP Track Item */}
                    <div className="p-2.5 bg-amber-50/50 border border-amber-200 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{tier.eliteReward.icon}</span>
                        <div>
                          <span className="text-[9px] font-bold text-amber-800 block uppercase">VIP Reward</span>
                          <span className="text-xs font-bold text-amber-950">{tier.eliteReward.name}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleClaimTier(tier.level, 'elite')}
                        disabled={!isUnlocked || !passState.hasElitePass || tier.claimedElite}
                        className={`px-2.5 py-1 text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                          tier.claimedElite
                            ? 'bg-[#16a34a] text-white cursor-default'
                            : isUnlocked && passState.hasElitePass
                            ? 'bg-amber-600 text-white hover:bg-amber-700'
                            : 'bg-amber-100 text-amber-600/50 cursor-not-allowed'
                        }`}
                      >
                        {tier.claimedElite ? 'Claimed' : !passState.hasElitePass ? 'Locked' : 'Claim'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Seasonal Quests & Objectives */}
          <div className="border border-[#dedede] bg-white p-6">
            <div className="border-b border-[#eeeeee] pb-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
                  Season Directives & XP Missions
                </h3>
                <p className="text-xs text-[#777777] mt-0.5">
                  Fulfill galactic commands to accelerate your Battle Pass level progression.
                </p>
              </div>

              <div className="flex gap-2">
                {(['all', 'daily', 'weekly', 'milestone'] as const).map((qf) => (
                  <button
                    key={qf}
                    type="button"
                    onClick={() => setQuestFilter(qf)}
                    className={`px-3 py-1 text-xs font-bold uppercase transition-colors ${
                      questFilter === qf
                        ? 'bg-[#111111] text-white'
                        : 'bg-[#f0f0f0] text-[#666666] hover:bg-[#e0e0e0]'
                    }`}
                  >
                    {qf}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredQuests.map((quest) => (
                <div
                  key={quest.id}
                  className="border border-[#dedede] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#fafafa]"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[9px] font-black uppercase bg-[#111111] text-white">
                        {quest.type}
                      </span>
                      <h4 className="font-bold text-sm text-[#111111]">{quest.title}</h4>
                    </div>
                    <p className="text-xs text-[#666666]">{quest.description}</p>
                    <div className="text-[11px] font-mono text-[#444444]">
                      Progress: {quest.currentCount.toLocaleString()} / {quest.targetCount.toLocaleString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-xs font-bold text-[#111111] font-mono">
                      +{quest.xpReward} XP
                    </span>
                    <button
                      type="button"
                      onClick={() => handleClaimQuest(quest)}
                      disabled={!quest.completed || quest.claimed}
                      className={`px-4 py-2 text-xs font-bold uppercase transition-colors cursor-pointer ${
                        quest.claimed
                          ? 'bg-[#16a34a] text-white cursor-default'
                          : quest.completed
                          ? 'bg-[#111111] text-white hover:bg-[#333333]'
                          : 'bg-[#dedede] text-[#888888] cursor-not-allowed'
                      }`}
                    >
                      {quest.claimed ? 'Collected' : quest.completed ? 'Claim XP →' : 'In Progress'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
