'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { suggestAssetPlacement, type SuggestAssetPlacementOutput } from '@/ai/flows/suggest-asset-placement';
import type { Asset, Equipment } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Bot, AlertTriangle, CheckCircle } from 'lucide-react';
import { Separator } from './ui/separator';

const formSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  powerRequirementWatts: z.coerce.number().min(1, 'Power is required'),
  weightKg: z.coerce.number().min(1, 'Weight is required'),
  networkPorts: z.coerce.number().min(0, 'Cannot be negative'),
});

type FormData = z.infer<typeof formSchema>;

export function AiPlacementForm({ rack, onAddEquipment }: { rack: Asset; onAddEquipment: (equipment: Omit<Equipment, 'id' | 'rackUnitPosition'>, suggestedLocation?: number) => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<SuggestAssetPlacementOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      label: '',
      powerRequirementWatts: 100,
      weightKg: 10,
      networkPorts: 2,
    },
  });

  const handleGetSuggestion = async (data: FormData) => {
    setIsLoading(true);
    setSuggestion(null);
    try {
      const result = await suggestAssetPlacement({
        rackId: rack.id,
        assetType: 'server', // Assuming server for now
        assetPowerRequirementWatts: data.powerRequirementWatts,
        assetWeightKg: data.weightKg,
        assetNetworkPorts: data.networkPorts,
        availablePowerWatts: rack.availablePowerWatts ?? 0,
        availableSpaceUnits: rack.availableSpaceUnits ?? 0,
        availableNetworkPorts: rack.availableNetworkPorts ?? 0,
        existingAssets:
          rack.equipment?.map((eq) => ({
            location: `${eq.rackUnitPosition}U`,
            powerConsumptionWatts: eq.powerRequirementWatts,
            weightKg: eq.weightKg,
            networkPorts: eq.networkPorts,
          })) ?? [],
      });
      setSuggestion(result);
    } catch (error) {
      console.error('AI suggestion failed:', error);
      toast({
        variant: 'destructive',
        title: 'AI Suggestion Failed',
        description: 'Could not get a placement suggestion. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = (data: FormData) => {
    const suggestedLocation = suggestion?.isPlacementPossible ? parseInt(suggestion.suggestedLocation, 10) : undefined;
    onAddEquipment(data, suggestedLocation);
    form.reset();
    setSuggestion(null);
  };

  return (
    <div className="space-y-6">
      <Separator />
      <h3 className="text-lg font-semibold text-foreground">Add New Equipment</h3>
      <Form {...form}>
        <form className="space-y-4">
          <FormField
            control={form.control}
            name="label"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Equipment Label</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., WEB-SRV-03" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="powerRequirementWatts"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Power (W)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="weightKg"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Weight (kg)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="networkPorts"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ports</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="flex items-center justify-between pt-4">
            <Button type="button" variant="outline" onClick={form.handleSubmit(handleGetSuggestion)} disabled={isLoading}>
              <Sparkles className="mr-2" />
              {isLoading ? 'Analyzing...' : 'AI Suggest Placement'}
            </Button>
            <Button type="button" onClick={form.handleSubmit(onSubmit)}>
              Add Manually
            </Button>
          </div>
        </form>
      </Form>
      {suggestion && (
        <Card className="mt-6 bg-secondary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot /> AI Placement Suggestion
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {suggestion.isPlacementPossible ? (
              <div className="flex items-start gap-3 text-green-400">
                <CheckCircle className="mt-1 h-5 w-5 flex-shrink-0" />
                <div className="flex-grow">
                  <p className="font-bold">
                    Recommended Location: <span className="text-foreground">{suggestion.suggestedLocation}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">{suggestion.reasoning}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 text-destructive">
                <AlertTriangle className="mt-1 h-5 w-5 flex-shrink-0" />
                <div className="flex-grow">
                  <p className="font-bold">Placement Not Possible</p>
                  <p className="text-sm text-muted-foreground">{suggestion.reasoning}</p>
                </div>
              </div>
            )}
            {suggestion.isPlacementPossible && (
                <Button className="w-full" onClick={form.handleSubmit(onSubmit)}>
                    Add to {suggestion.suggestedLocation}
                </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
