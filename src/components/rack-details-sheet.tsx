'use client';

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import type { Asset, Equipment } from '@/lib/types';
import { HardDrive, Zap, Weight, Network } from 'lucide-react';
import { AiPlacementForm } from './ai-placement-form';

interface RackDetailsSheetProps {
  rack: Asset | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddEquipment: (rackId: string, equipment: Omit<Equipment, 'id' | 'rackUnitPosition'>, suggestedLocation?: number) => void;
}

const StatCard = ({ icon: Icon, title, value, total, unit }: { icon: React.ElementType; title: string; value: number; total: number; unit: string }) => {
  const percentage = total > 0 ? (value / total) * 100 : 0;
  return (
    <div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-sm font-medium">{title}</span>
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-2xl font-bold text-foreground">
        {value} / <span className="text-lg font-medium text-muted-foreground">{total}{unit}</span>
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  );
};

export function RackDetailsSheet({ rack, isOpen, onOpenChange, onAddEquipment }: RackDetailsSheetProps) {
  if (!rack) return null;

  const usedPower = rack.equipment?.reduce((sum, eq) => sum + eq.powerRequirementWatts, 0) ?? 0;
  const usedSpace = rack.equipment?.length ?? 0; // Simple count, could be sum of U sizes if available
  const usedPorts = rack.equipment?.reduce((sum, eq) => sum + eq.networkPorts, 0) ?? 0;

  const handleAddEquipment = (newEquipment: Omit<Equipment, 'id' | 'rackUnitPosition'>, suggestedLocation?: number) => {
    onAddEquipment(rack.id, newEquipment, suggestedLocation);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle className="text-2xl">{rack.name}</SheetTitle>
          <SheetDescription>Manage equipment and view resource usage for this rack.</SheetDescription>
        </SheetHeader>
        <Separator className="my-4" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard icon={Zap} title="Power Usage" value={usedPower} total={rack.totalPowerWatts ?? 0} unit="W" />
          <StatCard icon={HardDrive} title="Space Usage" value={usedSpace} total={rack.totalSpaceUnits ?? 0} unit="U" />
          <StatCard icon={Network} title="Network Ports" value={usedPorts} total={rack.totalNetworkPorts ?? 0} unit="" />
        </div>

        <div className="mt-6">
          <h3 className="text-lg font-semibold text-foreground">Installed Equipment</h3>
          <ScrollArea className="mt-2 h-48 rounded-md border">
            <div className="p-4">
              {rack.equipment && rack.equipment.length > 0 ? (
                <div className="space-y-4">
                  {rack.equipment
                    .sort((a, b) => a.rackUnitPosition - b.rackUnitPosition)
                    .map((eq) => (
                      <div key={eq.id} className="flex items-center justify-between">
                        <div className="font-medium">
                          {eq.label} <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">U{eq.rackUnitPosition}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Zap className="h-3 w-3" /> {eq.powerRequirementWatts}W</span>
                          <span className="flex items-center gap-1"><Weight className="h-3 w-3" /> {eq.weightKg}kg</span>
                          <span className="flex items-center gap-1"><Network className="h-3 w-3" /> {eq.networkPorts}</span>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-center text-sm text-muted-foreground">No equipment installed.</p>
              )}
            </div>
          </ScrollArea>
        </div>
        
        <div className="mt-6">
            <AiPlacementForm rack={rack} onAddEquipment={handleAddEquipment} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
