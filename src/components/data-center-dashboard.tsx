'use client';

import { useState, useMemo, useCallback, MouseEvent } from 'react';
import { nanoid } from 'nanoid';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from '@/components/ui/sidebar';
import { AppLogo, AssetIcons } from '@/components/icons';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Search, Plus, LayoutGrid, X } from 'lucide-react';
import { initialAssets } from '@/lib/data';
import type { Asset, AssetType, Equipment } from '@/lib/types';
import { MapGrid } from './map-grid';
import { AssetItem } from './asset-item';
import { RackDetailsSheet } from './rack-details-sheet';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function DataCenterDashboard() {
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [placementMode, setPlacementMode] = useState<AssetType | null>(null);
  const [isRackSheetOpen, setIsRackSheetOpen] = useState(false);
  const { toast } = useToast();

  const handleAssetClick = (asset: Asset) => {
    setSelectedAssetId(asset.id);
    if (asset.type === 'rack') {
      setIsRackSheetOpen(true);
    }
  };

  const handleMapClick = (e: MouseEvent<HTMLDivElement>) => {
    if (placementMode) {
      const mapRect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - mapRect.left) / mapRect.width) * 100;
      const y = ((e.clientY - mapRect.top) / mapRect.height) * 100;

      const newAsset: Asset = {
        id: `${placementMode}-${nanoid(5)}`,
        name: `${placementMode.charAt(0).toUpperCase() + placementMode.slice(1)} ${assets.filter(a => a.type === placementMode).length + 1}`,
        type: placementMode,
        position: { x, y },
      };
      
      if(placementMode === 'rack'){
        newAsset.totalSpaceUnits = 42;
        newAsset.totalPowerWatts = 15000;
        newAsset.totalNetworkPorts = 48;
        newAsset.availableSpaceUnits = 42;
        newAsset.availablePowerWatts = 15000;
        newAsset.availableNetworkPorts = 48;
        newAsset.equipment = [];
      }

      setAssets((prev) => [...prev, newAsset]);
      setPlacementMode(null);
      toast({ title: `Added ${newAsset.name}`, description: 'Asset placed on the map.' });
    } else {
        // Deselect if clicking on empty space
        if (e.target === e.currentTarget) {
            setSelectedAssetId(null);
        }
    }
  };
  
  const handleAddEquipment = useCallback((rackId: string, newEquipmentData: Omit<Equipment, 'id' | 'rackUnitPosition'>, suggestedLocation?: number) => {
    setAssets(prevAssets => {
        return prevAssets.map(asset => {
            if (asset.id === rackId && asset.type === 'rack') {
                
                const rackUnitPosition = suggestedLocation ?? (Math.max(0, ...(asset.equipment?.map(e => e.rackUnitPosition) ?? [0])) + 1);

                const newEquipment: Equipment = {
                    id: `eq-${nanoid(5)}`,
                    ...newEquipmentData,
                    rackUnitPosition
                };

                const updatedEquipment = [...(asset.equipment ?? []), newEquipment];

                toast({ title: "Equipment Added", description: `${newEquipment.label} has been added to ${asset.name}.` });

                return {
                    ...asset,
                    equipment: updatedEquipment,
                };
            }
            return asset;
        });
    });
    setIsRackSheetOpen(false);
  }, [toast]);

  const filteredAssets = useMemo(() => {
    if (!searchTerm) return assets;
    return assets.filter(
      (asset) =>
        asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.equipment?.some((eq) => eq.label.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [assets, searchTerm]);
  
  const searchedAssetId = useMemo(() => {
    if (!searchTerm) return null;
    const found = assets.find(asset => 
        asset.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        asset.equipment?.some(eq => eq.label.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    return found?.id ?? null;
  }, [assets, searchTerm]);

  const selectedRack = useMemo(() => {
    if (!selectedAssetId) return null;
    const asset = assets.find(a => a.id === selectedAssetId);
    return asset?.type === 'rack' ? asset : null;
  }, [assets, selectedAssetId]);
  
  const assetTypes: AssetType[] = ['rack', 'generator', 'camera', 'ups', 'electrical-panel'];

  return (
    <SidebarProvider>
      <Sidebar variant="sidebar" collapsible="icon" className="border-r border-sidebar-border">
        <SidebarHeader>
          <Button variant="ghost" className="h-10 w-full justify-start gap-3 px-2">
            <AppLogo className="h-6 w-6 text-primary" />
            <span className="text-lg font-semibold">Data Center Mapper</span>
          </Button>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search assets..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </SidebarGroup>
          <Separator />
          <SidebarGroup>
            <SidebarGroupLabel className="flex items-center justify-between">
                <span>Add Assets</span>
                {placementMode && (
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setPlacementMode(null)}>
                        <X className="h-4 w-4" />
                    </Button>
                )}
            </SidebarGroupLabel>
            <SidebarMenu>
              {assetTypes.map((type) => {
                const Icon = AssetIcons[type];
                return (
                  <SidebarMenuItem key={type}>
                    <SidebarMenuButton
                      onClick={() => setPlacementMode(type)}
                      isActive={placementMode === type}
                      tooltip={{ children: `Add ${type}` }}
                    >
                      <Icon />
                      <span>{type.charAt(0).toUpperCase() + type.slice(1)}</span>
                      <Plus className="ml-auto" />
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
          <Separator />
          <SidebarGroup>
            <SidebarGroupLabel>Map Controls</SidebarGroupLabel>
            <div className="flex items-center justify-between p-2">
              <Label htmlFor="grid-toggle" className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4" />
                Show Grid
              </Label>
              <Switch id="grid-toggle" checked={showGrid} onCheckedChange={setShowGrid} />
            </div>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        <div 
            className={cn("relative m-4 h-[calc(100vh-2rem)] overflow-hidden rounded-xl border-2 bg-card shadow-inner", placementMode && "cursor-crosshair")}
            onClick={handleMapClick}
        >
          <MapGrid visible={showGrid} />
          <div className="relative h-full w-full">
            {filteredAssets.map((asset) => (
              <AssetItem
                key={asset.id}
                asset={asset}
                onClick={handleAssetClick}
                isSelected={asset.id === selectedAssetId || asset.id === searchedAssetId}
              />
            ))}
          </div>
        </div>
      </SidebarInset>
      
      <RackDetailsSheet 
        rack={selectedRack}
        isOpen={isRackSheetOpen}
        onOpenChange={setIsRackSheetOpen}
        onAddEquipment={handleAddEquipment}
      />
    </SidebarProvider>
  );
}
