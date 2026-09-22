export type RaceId = 'asgard' | 'goauld' | 'replicator' | 'tauri' | 'tollan';

export interface Race {
  id: RaceId;
  name: string;
  bonusLabel: string;
  bonusPercent: number;
  bankName: string;
  attackModifier: number;
  defenseModifier: number;
  incomeModifier: number;
  covertModifier: number;
  description: string;
}

export interface Government {
  id: string;
  name: string;
  description: string;
  economyModifier: number;
  researchModifier: number;
  militaryModifier: number;
  defenseModifier: number;
  colonyModifier: number;
  fleetModifier: number;
}

export type DefconLevel = 0 | 1 | 2 | 3 | 4;

export interface PlayerResources {
  naquadah: number;
  bankedNaquadah: number;
  metal: number;
  crystal: number;
  deuterium: number;
  energy: number;
  maxEnergy: number;
  attackTurns: number;
  untrainedUnits: number;
  miners: number;
  lifers: number;
  unitProduction: number;
  attackUnits: number;
  defenseUnits: number;
  spies: number;
  antiSpies: number;
  superUnits: number;
  darkMatter?: number;
  credits?: number;
}

export interface PlayerProfile {
  id: string;
  username: string;
  displayName: string;
  race: RaceId;
  governmentId: string;
  rankName: string;
  rankLevel: number;
  glory: number;
  reputation: number;
  defconLevel: DefconLevel;
  vacationUntil: string | null;
  ascended: boolean;
  lastTurnAt: string;
  avatarUrl?: string;
  title?: string;
  name?: string;
  level?: number;
  planetName?: string;
}

export interface Technology {
  id: string;
  key: string;
  name: string;
  category: 'offense' | 'defense' | 'covert' | 'anti-covert';
  baseCost: number;
  costGrowth: number;
  level: number;
  description: string;
}

export type EquipmentCategory = 'weapon' | 'armor' | 'shield';

export interface WeaponType {
  id: string;
  name: string;
  category: 'Offense' | 'Defense';
  itemType: EquipmentCategory;
  subCategory: string;
  tier: number;
  power: number;
  attack: number;
  defense: number;
  price: number;
  crewReq?: number;
  upkeep?: number;
  mass?: string;
  range?: string;
  specSummary: string;
  doctrine?: string;
  description: string;
  maxDurability: number;
}

export interface PlayerWeapon {
  id: string;
  weaponTypeId: string;
  quantity: number;
  durability: number; // 0 to 100%
}

export interface TargetRealm {
  id: string;
  commanderName: string;
  race: string;
  rank: string;
  score: number;
  estimatedUnits: number;
  estimatedNaquadah: number;
  isProtected: boolean;
  defenseLevel: number;
  antiCovertLevel: number;
}

export interface BattleRecord {
  id: string;
  timestamp: string;
  targetId?: string;
  targetName: string;
  actionType?: 'attack' | 'raid';
  action?: 'attack' | 'raid';
  turnsSpent: number;
  attackerScore: number;
  defenderScore: number;
  victory: boolean;
  loot: number;
  attackerCasualties: number;
  defenderCasualties: number;
}

export interface CovertMissionRecord {
  id: string;
  timestamp: string;
  targetId?: string;
  targetName: string;
  missionType?: 'recon' | 'spy' | 'sabotage';
  type?: 'recon' | 'spy' | 'sabotage';
  agentsSent: number;
  success: boolean;
  detected: boolean;
  resultText: string;
  intel?: {
    attackUnits: number;
    defenseUnits: number;
    naquadah: number;
    spies?: number;
    antiSpies?: number;
  };
}

export interface MothershipModule {
  key: string;
  name: string;
  level: number;
  baseCost: number;
  benefit: string;
}

export interface PlanetColony {
  id: string;
  name: string;
  coordinate: string;
  biome: string;
  level: number;
  incomeBonus: number;
  defenseBonus: number;
  moonName?: string;
  jumpGateLevel: number;
}

export interface MarketOrder {
  id: string;
  sellerName: string;
  resourceType: 'naquadah' | 'super-weapon' | 'energy-core';
  quantity: number;
  pricePerUnit: number;
  totalCost: number;
}

export interface MercenaryContract {
  id: string;
  name: string;
  type: 'infantry' | 'heavy' | 'infiltrator';
  attackPower: number;
  defensePower: number;
  cost: number;
  upkeepPerTurn: number;
  available: number;
}

export interface RankingEntry {
  rank: number;
  commanderName: string;
  race: string;
  overallScore: number;
  attackScore: number;
  defenseScore: number;
  covertScore: number;
  mothershipScore: number;
  glory: number;
}

export interface Alliance {
  id: string;
  name: string;
  tag: string;
  leader: string;
  membersCount: number;
  treasury: number;
  isOpen: boolean;
}

export interface GameMessage {
  id: string;
  sender: string;
  recipient: string;
  subject: string;
  body: string;
  timestamp: string;
  read: boolean;
}

export type CronJobId =
  | 'turn_cron'
  | 'daily_cron'
  | 'market_cron'
  | 'target_regen_cron'
  | 'events_cron';

export interface CronJob {
  id: CronJobId;
  name: string;
  description: string;
  schedule: string;
  intervalSeconds: number;
  enabled: boolean;
  lastRunAt: string | null;
  nextRunAt: string;
  runCount: number;
  lastExecutionMs: number;
  status: 'idle' | 'running' | 'success' | 'failed';
  lastResultSummary: string;
  commandSnippet: string;
}

export interface CronExecutionLog {
  id: string;
  jobId: CronJobId;
  jobName: string;
  timestamp: string;
  durationMs: number;
  status: 'success' | 'warning' | 'error';
  message: string;
  details?: {
    turnsAdded?: number;
    incomeAdded?: number;
    unitsAdded?: number;
    upkeepDeducted?: number;
    interestAccrued?: number;
    targetsRegenerated?: number;
    eventsFired?: string;
    marketFluctuation?: string;
    metalMined?: number;
    crystalMined?: number;
    deuteriumMined?: number;
  };
}

export interface CronConfig {
  autoTickEnabled: boolean;
  tickIntervalSeconds: number;
  offlineCatchup: boolean;
  soundOnTick: boolean;
}

// ==========================================
// OGAME TECH TREE & EMPIRE EXPANSION TYPES
// ==========================================

export type OGameTechBranch =
  | 'economics'
  | 'science'
  | 'military'
  | 'advanced_science'
  | 'advanced_fleet'
  | 'endgame'
  | 'megastructures';

export type OGameTechCategory =
  | 'energy'
  | 'mining'
  | 'materials'
  | 'computing'
  | 'physics'
  | 'propulsion'
  | 'weapons'
  | 'shields'
  | 'armor'
  | 'espionage'
  | 'colonization'
  | 'fleet'
  | 'military'
  | 'economy'
  | 'diplomacy'
  | 'biology'
  | 'ai'
  | 'quantum'
  | 'dimensional'
  | 'megastructure';

export interface TechPrerequisite {
  type: 'tech' | 'facility' | 'shipyard';
  id: string;
  name: string;
  requiredLevel: number;
}

export interface TechEffect {
  type:
    | 'production_boost'
    | 'energy_boost'
    | 'speed_boost'
    | 'weapon_boost'
    | 'shield_boost'
    | 'armor_boost'
    | 'fleet_slot'
    | 'hangar_capacity'
    | 'expedition_slot'
    | 'research_speed';
  label: string;
  valuePerLevel: number;
  unit: '%' | '+' | 'slots';
}

export interface OGameTechnology {
  id: string;
  name: string;
  branch: OGameTechBranch;
  category: OGameTechCategory;
  description: string;
  level: number;
  maxLevel: number;
  baseCost: {
    metal: number;
    crystal: number;
    deuterium: number;
    energy: number;
  };
  costMultiplier: number;
  baseTimeSeconds: number;
  prerequisites: TechPrerequisite[];
  effects: TechEffect[];
  unlockTargets: string[]; // List of ships, buildings, defenses unlocked
  isUnique?: boolean;
}

export interface ResearchQueueItem {
  id: string;
  techId: string;
  techName: string;
  targetLevel: number;
  startedAt: number;
  durationSeconds: number;
  remainingSeconds: number;
  metalCost: number;
  crystalCost: number;
  deuteriumCost: number;
}

export type LabSpecialization =
  | 'physics'
  | 'engineering'
  | 'biology'
  | 'military'
  | 'computer'
  | 'propulsion'
  | 'energy'
  | 'quantum'
  | 'ai'
  | 'dimensional';

// Industrial Facilities & Factories
export type FacilityCategory = 'resource' | 'processing' | 'manufacturing' | 'infrastructure';

export interface OGameFacility {
  id: string;
  name: string;
  category: FacilityCategory;
  description: string;
  level: number;
  maxLevel: number;
  baseCost: {
    metal: number;
    crystal: number;
    deuterium: number;
  };
  costMultiplier: number;
  energyConsumptionPerLevel: number;
  productionPerLevel?: {
    metal?: number;
    crystal?: number;
    deuterium?: number;
    energy?: number;
  };
  bonusDescription: string;
  prerequisites: TechPrerequisite[];
  baseBuildTimeSeconds?: number;
}

export interface FactoryQueueItem {
  id: string;
  facilityId: string;
  facilityName: string;
  targetLevel: number;
  startedAt: number;
  durationSeconds: number;
  remainingSeconds: number;
  metalCost?: number;
  crystalCost?: number;
  deuteriumCost?: number;
}

// Shipyard & Ships
export type OGameShipCategory = 'civilian' | 'combat' | 'carrier' | 'specialized' | 'capital';

export interface OGameShip {
  id: string;
  name: string;
  category: OGameShipCategory;
  description: string;
  structure: number; // Hull HP
  shield: number;
  weaponPower: number;
  cargoCapacity: number;
  speed: number;
  fuelConsumption: number;
  cost: {
    metal: number;
    crystal: number;
    deuterium: number;
  };
  buildTimeSeconds: number;
  hangarCapacity?: number; // For carriers
  prerequisites: TechPrerequisite[];
  rapidfireAgainst: Record<string, number>; // target ship ID -> shots per round
  quantity: number; // Player's built fleet inventory
}

export interface ShipyardQueueItem {
  id: string;
  shipId: string;
  shipName: string;
  quantity: number;
  completedQuantity: number;
  totalTimeSeconds: number;
  remainingSeconds: number;
  startedAt: number;
}

export type FleetFormationType =
  | 'standard'
  | 'line'
  | 'wedge'
  | 'defensive'
  | 'assault'
  | 'carrier';

export interface FleetFormation {
  id: FleetFormationType;
  name: string;
  description: string;
  attackModifier: number;
  defenseModifier: number;
  speedModifier: number;
  flagshipProtection: number;
}

// Planetary Defense Grid
export type OGameDefenseCategory = 'kinetic' | 'laser' | 'plasma' | 'missile' | 'shield';

export interface OGameDefense {
  id: string;
  name: string;
  category: OGameDefenseCategory;
  description: string;
  structure: number;
  shield: number;
  weaponPower: number;
  cost: {
    metal: number;
    crystal: number;
    deuterium: number;
  };
  buildTimeSeconds: number;
  prerequisites: TechPrerequisite[];
  quantity: number;
  maxBuildable?: number; // e.g. for planetary shield domes: 1
}

export interface DefenseQueueItem {
  id: string;
  defenseId: string;
  defenseName: string;
  quantity: number;
  completedQuantity: number;
  totalTimeSeconds: number;
  remainingSeconds: number;
  startedAt: number;
}

// Deep Space Expeditions
export type ExpeditionMissionType =
  | 'exploration'
  | 'deep_space'
  | 'anomaly'
  | 'alien_contact'
  | 'relic_discovery'
  | 'derelict_salvage'
  | 'dimensional';

export interface ExpeditionFleetAssignment {
  shipId: string;
  shipName: string;
  quantity: number;
}

export interface ExpeditionMission {
  id: string;
  type: ExpeditionMissionType;
  name: string;
  targetSector: string;
  durationSeconds: number;
  remainingSeconds: number;
  startedAt: number;
  fleet: ExpeditionFleetAssignment[];
  status: 'en_route' | 'completed' | 'reported';
}

export interface ExpeditionLog {
  id: string;
  timestamp: string;
  sector: string;
  missionType: ExpeditionMissionType;
  status: 'triumph' | 'discovery' | 'peril' | 'hostile';
  narrative: string;
  loot?: {
    metal?: number;
    crystal?: number;
    deuterium?: number;
    naquadah?: number;
    shipsFound?: { name: string; quantity: number }[];
    relicName?: string;
  };
}

// Megastructure Projects
export interface MegastructureStage {
  stageNumber: number;
  name: string;
  cost: {
    metal: number;
    crystal: number;
    deuterium: number;
  };
  durationSeconds: number;
  completed: boolean;
  effectDescription: string;
}

export interface MegastructureProject {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  icon: string;
  currentStage: number; // 0 = not started, 1..totalStages
  totalStages: number;
  stages: MegastructureStage[];
  prerequisites: TechPrerequisite[];
  isConstructing: boolean;
  constructionRemainingSeconds: number;
  grandBenefit: string;
}

// ==========================================
// STORE & BATTLE PASS TYPES
// ==========================================

export type StoreCurrency = 'darkMatter' | 'credits' | 'naquadah';

export interface StoreItem {
  id: string;
  name: string;
  category: 'officer' | 'booster' | 'relic' | 'cosmetic' | 'crate';
  description: string;
  icon: string;
  price: number;
  currency: StoreCurrency;
  durationDays?: number;
  bonusEffect: string;
  purchased?: boolean;
  quantityOwned?: number;
}

export interface CosmeticRewardDetails {
  id: string;
  name: string;
  type: 'skin' | 'avatar' | 'title' | 'engine_trail' | 'hologram';
  rarity: 'rare' | 'epic' | 'legendary' | 'mythic';
  icon: string;
  description: string;
  previewColor: string;
  equipped?: boolean;
}

export interface ResourceBonusDetails {
  naquadah?: number;
  metal?: number;
  crystal?: number;
  deuterium?: number;
  energy?: number;
  attackTurns?: number;
  darkMatter?: number;
  attackUnits?: number;
}

export interface BattlePassTier {
  level: number;
  requiredXp: number;
  freeReward: {
    name: string;
    type: 'resource' | 'ship' | 'currency' | 'speedup';
    quantity: number;
    icon: string;
    resourceBonus?: ResourceBonusDetails;
  };
  eliteReward: {
    name: string;
    type: 'darkMatter' | 'titanShip' | 'relic' | 'exclusiveTitle' | 'skin';
    quantity: number;
    icon: string;
    cosmeticReward?: CosmeticRewardDetails;
    resourceBonus?: ResourceBonusDetails;
  };
  claimedFree?: boolean;
  claimedElite?: boolean;
}

export interface BattlePassQuest {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'milestone';
  targetCount: number;
  currentCount: number;
  xpReward: number;
  completed: boolean;
  claimed: boolean;
}

export interface BattlePassState {
  seasonNumber: number;
  seasonName: string;
  daysRemaining: number;
  currentLevel: number;
  currentXp: number;
  xpToNextLevel: number;
  hasElitePass: boolean;
  totalXpEarned: number;
  battlePassPoints?: number;
}

export interface BattlePassShopItem {
  id: string;
  name: string;
  category: 'unit_skin' | 'resource_bundle';
  description: string;
  pricePoints: number;
  icon: string;
  rarity: 'rare' | 'epic' | 'legendary' | 'mythic';
  unitTarget?: string;
  previewColor?: string;
  accentColor?: string;
  bonusEffect?: string;
  resourceBonus?: ResourceBonusDetails;
  cosmeticDetails?: CosmeticRewardDetails;
  purchased?: boolean;
  purchaseCount?: number;
}

// ==========================================
// ACCOUNT PROFILES & DOSSIER TYPES
// ==========================================

export interface CommanderProfileSlot {
  id: string;
  slotNumber: number;
  commanderName: string;
  title: string;
  race: RaceId;
  governmentId: string;
  level: number;
  avatarUrl: string;
  isActive: boolean;
  lastPlayed: string;
  planetsCount: number;
  fleetScore: number;
  darkMatter: number;
}

export interface CareerStats {
  totalBattles: number;
  victories: number;
  defeats: number;
  winRate: number;
  totalLootNaquadah: number;
  planetsColonized: number;
  moonsDiscovered: number;
  stargatesDialed: number;
  expeditionsCompleted: number;
  debrisRecycled: number;
  darkMatterEarned: number;
  ascensionsCount: number;
}

// ==========================================
// MMORPG OGAME SYSTEMS TYPES
// ==========================================

export interface OGameServer {
  id: string;
  name: string;
  type: 'classic' | 'war' | 'speed' | 'eco';
  speedMultiplier: number;
  fleetSpeedMultiplier: number;
  debrisFieldPercent: number; // 30%, 70%, 80%
  playersOnline: number;
  galaxiesCount: number;
  systemsPerGalaxy: number;
  acsEnabled: boolean;
  defensesToDebris: boolean;
  status: 'active' | 'recommended' | 'hardcore';
  description: string;
}

export interface SolarSystemSlot {
  slotNumber: number; // 1 - 15
  type: 'empty' | 'planet';
  planetName?: string;
  planetClass?: string;
  planetDiameterKm?: number;
  temperatureMin?: number;
  temperatureMax?: number;
  playerName?: string;
  playerRank?: number;
  allianceTag?: string;
  playerStatus?: 'active' | 'inactive' | 'vacation' | 'strong' | 'noob';
  hasMoon?: boolean;
  moonName?: string;
  moonDiameterKm?: number;
  debrisField?: {
    metal: number;
    crystal: number;
  };
}

export interface ACSAttackGroup {
  id: string;
  missionName: string;
  targetCoord: string;
  leadCommander: string;
  members: string[];
  totalShips: number;
  arrivalSeconds: number;
  status: 'coordinating' | 'in_flight' | 'engaged';
}

export interface MissileSiloData {
  level: number;
  ipmCount: number; // Interplanetary Missiles
  abmCount: number; // Anti-Ballistic Missiles
  maxCapacity: number;
  rangeSystems: number;
}

// ==========================================
// HYPERSPACE & EXTENDED MOTHERSHIP TYPES
// ==========================================

export interface HyperspaceDriveTech {
  id: string;
  name: string;
  tier: number;
  speedMultiplier: number;
  fuelEfficiency: number;
  deuteriumCostPerHour: number;
  description: string;
  level: number;
}

export interface SubspaceJumpGate {
  id: string;
  name: string;
  originMoon: string;
  destinationMoon: string;
  chargePercentage: number;
  ready: boolean;
  cooldownSeconds: number;
}

export interface WormholeAnomaly {
  id: string;
  name: string;
  stability: 'stable' | 'fluctuating' | 'critical';
  destinationSector: string;
  dangerRating: 'low' | 'moderate' | 'extreme';
  rewardPotential: string;
  durationSeconds: number;
}

export interface MothershipTitanClass {
  id: string;
  name: string;
  hullType: 'dreadnought' | 'titan' | 'colossus' | 'world_eater' | 'leviathan';
  hullHp: number;
  shieldHp: number;
  firepower: number;
  energyCore: number;
  hangarSlots: number;
  flagshipBonus: string;
  description: string;
}

export interface MothershipTacticalAbility {
  id: string;
  name: string;
  energyCost: number;
  cooldownSeconds: number;
  remainingCooldown: number;
  icon: string;
  description: string;
  effectType: 'bombardment' | 'shield_overcharge' | 'warp_jump' | 'sensor_sweep' | 'fleet_aura';
}

// ==========================================
// PLANETARY & LUNAR A-Z AND SIZE 1-9 TYPES
// ==========================================

export type PlanetaryClassLetter =
  | 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J'
  | 'K' | 'L' | 'M' | 'N' | 'O' | 'P' | 'Q' | 'R' | 'S' | 'T'
  | 'U' | 'V' | 'W' | 'X' | 'Y' | 'Z';

export interface PlanetaryClassAZ {
  letter: PlanetaryClassLetter;
  className: string;
  typeCategory: string;
  scientificDesignation: string;
  atmosphereComposition: string;
  surfaceComposition: string;
  temperatureRange: string;
  averageDiameterKm: number;
  sizeRating: number; // 1 to 9
  habitabilityScore: number; // 0 to 100
  metalMultiplier: number;
  crystalMultiplier: number;
  deuteriumMultiplier: number;
  energyMultiplier: number;
  description: string;
  subClasses: string[];
  subTypes: string[];
  colorHex: string;
}

export interface MoonClassAZ {
  classCode: string;
  className: string;
  originType: 'captured_asteroid' | 'collision_ejecta' | 'co_accretion' | 'ancient_construct';
  densityGcm3: number;
  surfaceGravityG: number;
  fieldsMax: number;
  lunarSizeRating: number; // 1 to 9
  specialFeature: string;
  phalanxEfficiency: number; // %
  jumpGateSynergy: number; // %
  description: string;
}

export interface PlanetarySizeScale {
  sizeLevel: number; // 1 to 9
  label: string;
  category: string;
  fieldsRange: string;
  diameterRangeKm: string;
  massComparison: string;
  defenseSlots: number;
  maxBuildingCapacity: number;
  tacticalAdvantage: string;
}

export interface InterstellarCelestialObject {
  id: string;
  name: string;
  category: 'star' | 'pulsar' | 'black_hole' | 'nebula' | 'dyson_swarm' | 'quasar' | 'asteroid_belt' | 'supergate';
  spectralClass?: string;
  luminosity: string;
  radiationIndex: string;
  resourceYield: string;
  tacticalEffect: string;
  coordinates: string;
  description: string;
}

export type StargateGalaxy = 'Milky Way' | 'Pegasus' | 'Ori Galaxy' | 'Destiny Cosmic Void' | 'Ida Galaxy';
export type NpcThreatLevel = 'Harmless / Pacifist' | 'Moderate / Cautious' | 'High / Aggressive' | 'Extinction Level / Cataclysmic';
export type NpcDiplomaticStatus = 'Hostile' | 'Neutral' | 'Alliance Partner' | 'Rogue / Marauder' | 'Ascended / Beyond Contact';

export interface StargateNpcRace {
  id: string;
  name: string;
  designationOrTitle: string;
  canonicalSeries: 'Stargate SG-1' | 'Stargate Atlantis' | 'Stargate Universe' | 'The Ark of Truth';
  galaxy: StargateGalaxy;
  homeworld: string;
  stargateAddress: string;
  classification: 'Organic Humanoid' | 'Bio-Mechanical' | 'Synthetic / Nanite' | 'Parasitic Symbiote' | 'Higher Energy / Ascended' | 'Amphibious / Reptilian';
  threatLevel: NpcThreatLevel;
  diplomaticStatus: NpcDiplomaticStatus;
  factionLeader: string;
  flagshipClass: string;
  fleetStrength: number;
  tacticalTraits: string[];
  loreDescription: string;
  firstAppearanceEpisode: string;
  combatStats: {
    attackBonusPercent: number;
    shieldHarmonicsPercent: number;
    sensorStealthPercent: number;
    technologicalTier: number;
  };
  resourceLoot: {
    naquadah: number;
    metalOrTrinium: number;
    crystal: number;
    deuterium: number;
  };
  avatarEmoji: string;
  sigilColor: string;
}


