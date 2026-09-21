export interface StargateAddress {
  id: string;
  name: string;
  galaxy: 'Milky Way' | 'Pegasus' | 'Universe' | 'Destiny';
  symbols: string[]; // 7 or 9 chevrons
  status: 'offline' | 'dialing' | 'connected' | 'locked';
  connectedTo?: string;
  securityLevel: 'Safe' | 'Restricted' | 'Hostile' | 'Unknown';
  description: string;
}

export const STARGATE_NETWORK: StargateAddress[] = [
  {
    id: 'sg_earth',
    name: 'Earth / Alpha Site (Tau\'ri)',
    galaxy: 'Milky Way',
    symbols: ['♄', '♃', '♂', '♀', '☿', '☉', '♅'],
    status: 'connected',
    connectedTo: 'sg_atlantis',
    securityLevel: 'Safe',
    description: 'Primary Stargate command center located beneath Cheyenne Mountain.',
  },
  {
    id: 'sg_atlantis',
    name: 'Atlantis City-Ship (Lantea)',
    galaxy: 'Pegasus',
    symbols: ['☿', '♀', '♁', 'Mars', '♃', '♄', '♆'],
    status: 'connected',
    connectedTo: 'sg_earth',
    securityLevel: 'Safe',
    description: 'Ancient city-ship floating on the ocean of Lantea in the Pegasus galaxy.',
  },
  {
    id: 'sg_destiny',
    name: 'Ancient Vessel Destiny',
    galaxy: 'Destiny',
    symbols: ['☉', '☽', '☿', '♀', '♁', '♂', '♃', '♄', '♅'],
    status: 'offline',
    securityLevel: 'Unknown',
    description: 'Automated Ancient exploration vessel seeding gates across the far reaches of the universe.',
  },
  {
    id: 'sg_chulak',
    name: 'Chulak (Jaffa Stronghold)',
    galaxy: 'Milky Way',
    symbols: ['♂', '♃', '♄', '☉', '☽', '♅', '♆'],
    status: 'offline',
    securityLevel: 'Restricted',
    description: 'Forested homeworld of the Free Jaffa Nation.',
  },
  {
    id: 'sg_lantea',
    name: 'M7R-227 (Pegasus Hub)',
    galaxy: 'Pegasus',
    symbols: ['♁', '♀', '☿', '☉', '☽', '♄', '♃'],
    status: 'offline',
    securityLevel: 'Hostile',
    description: 'Wraith-patrolled agricultural world with active Ancient temple ruins.',
  },
  {
    id: 'sg_novus',
    name: 'Novus (Destiny Descendants)',
    galaxy: 'Universe',
    symbols: ['♅', '♆', '☉', '☽', '☿', '♀', '♁', '♂', '♃'],
    status: 'offline',
    securityLevel: 'Safe',
    description: 'Colonial human civilization established by Destiny time-travelers.',
  },
];
