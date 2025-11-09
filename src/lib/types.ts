export type AssetType = 'rack' | 'generator' | 'camera' | 'ups' | 'electrical-panel';

export type Position = {
  x: number; // percentage
  y: number; // percentage
};

export type Equipment = {
  id: string;
  label: string;
  rackUnitPosition: number; // e.g., 1, 2, 3 ... 42
  powerRequirementWatts: number;
  weightKg: number;
  networkPorts: number;
};

export type Asset = {
  id: string;
  name: string;
  type: AssetType;
  position: Position;
  // Rack-specific properties
  equipment?: Equipment[];
  availableSpaceUnits?: number;
  availablePowerWatts?: number;
  availableNetworkPorts?: number;
  totalSpaceUnits?: number;
  totalPowerWatts?: number;
  totalNetworkPorts?: number;
  weightKg?: number; // for non-rack assets
};
