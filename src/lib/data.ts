import type { Asset } from './types';

export const initialAssets: Asset[] = [
  {
    id: 'rack-01',
    name: 'Rack A1',
    type: 'rack',
    position: { x: 10, y: 15 },
    totalSpaceUnits: 42,
    totalPowerWatts: 15000,
    totalNetworkPorts: 48,
    availableSpaceUnits: 20,
    availablePowerWatts: 8000,
    availableNetworkPorts: 24,
    equipment: [
      { id: 'srv-101', label: 'WEB-SRV-01', rackUnitPosition: 1, powerRequirementWatts: 500, weightKg: 20, networkPorts: 2 },
      { id: 'srv-102', label: 'DB-SRV-01', rackUnitPosition: 4, powerRequirementWatts: 750, weightKg: 25, networkPorts: 4 },
      { id: 'san-101', label: 'STORAGE-A', rackUnitPosition: 10, powerRequirementWatts: 1200, weightKg: 40, networkPorts: 8 },
    ],
  },
  {
    id: 'rack-02',
    name: 'Rack A2',
    type: 'rack',
    position: { x: 10, y: 45 },
    totalSpaceUnits: 42,
    totalPowerWatts: 15000,
    totalNetworkPorts: 48,
    availableSpaceUnits: 35,
    availablePowerWatts: 12000,
    availableNetworkPorts: 40,
    equipment: [
      { id: 'srv-201', label: 'APP-SRV-01', rackUnitPosition: 1, powerRequirementWatts: 600, weightKg: 22, networkPorts: 2 },
    ],
  },
  {
    id: 'gen-01',
    name: 'Generator 1',
    type: 'generator',
    position: { x: 80, y: 10 },
    weightKg: 2000,
  },
  {
    id: 'ups-01',
    name: 'Main UPS',
    type: 'ups',
    position: { x: 80, y: 30 },
    weightKg: 1500,
  },
  {
    id: 'cam-01',
    name: 'Corridor Cam',
    type: 'camera',
    position: { x: 50, y: 5 },
  },
  {
    id: 'panel-01',
    name: 'Elec. Panel A',
    type: 'electrical-panel',
    position: { x: 2, y: 80 },
  },
];
