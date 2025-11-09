'use client';

import type { Asset } from '@/lib/types';
import { cn } from '@/lib/utils';
import { AssetIcons } from '@/components/icons';
import { Button } from './ui/button';

interface AssetItemProps {
  asset: Asset;
  onClick: (asset: Asset) => void;
  isSelected: boolean;
}

export function AssetItem({ asset, onClick, isSelected }: AssetItemProps) {
  const Icon = AssetIcons[asset.type];

  return (
    <div
      className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
      style={{ left: `${asset.position.x}%`, top: `${asset.position.y}%` }}
      onClick={() => onClick(asset)}
    >
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          'h-14 w-14 cursor-pointer rounded-lg border-2 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-card',
          isSelected
            ? 'border-accent shadow-2xl shadow-accent/40'
            : 'border-transparent hover:border-border',
          asset.type === 'rack' ? 'h-20 w-14' : 'h-14 w-14'
        )}
      >
        <Icon className={cn('h-6 w-6', asset.type === 'rack' && 'h-8 w-8')} />
      </Button>
      <span
        className={cn(
          'mt-1 rounded-full bg-background/50 px-2 py-0.5 text-xs font-medium text-foreground/80 backdrop-blur-sm',
          isSelected && 'text-accent-foreground bg-accent/80'
        )}
      >
        {asset.name}
      </span>
    </div>
  );
}
