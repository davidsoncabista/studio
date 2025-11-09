import { Server, Zap, Camera, BatteryCharging, CircuitBoard, type LucideProps } from 'lucide-react';
import type { AssetType } from '@/lib/types';

export const AssetIcons: Record<AssetType, React.FC<LucideProps>> = {
  rack: Server,
  generator: Zap,
  camera: Camera,
  ups: BatteryCharging,
  'electrical-panel': CircuitBoard,
};

export const AppLogo = (props: LucideProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <line x1="9" y1="21" x2="9" y2="9" />
    </svg>
  );
  
