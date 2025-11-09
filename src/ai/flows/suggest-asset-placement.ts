'use server';

/**
 * @fileOverview AI agent to suggest optimal asset placement within a data center rack.
 *
 * - suggestAssetPlacement - A function that suggests the best location for a new asset in a data center rack.
 * - SuggestAssetPlacementInput - The input type for the suggestAssetPlacement function.
 * - SuggestAssetPlacementOutput - The return type for the suggestAssetPlacement function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestAssetPlacementInputSchema = z.object({
  rackId: z.string().describe('The ID of the rack where the asset will be placed.'),
  assetType: z.string().describe('The type of asset to be placed (e.g., server, storage device).'),
  assetPowerRequirementWatts: z.number().describe('The power requirement of the asset in watts.'),
  assetWeightKg: z.number().describe('The weight of the asset in kilograms.'),
  assetNetworkPorts: z.number().describe('The number of network ports required by the asset.'),
  availablePowerWatts: z.number().describe('The total available power in the rack in watts.'),
  availableSpaceUnits: z.number().describe('The available space in the rack in rack units (U).'),
  availableNetworkPorts: z.number().describe('The number of available network ports in the rack.'),
  existingAssets: z.array(
    z.object({
      location: z.string().describe('The location of the existing asset in the rack (e.g., 1U, 5U).'),
      powerConsumptionWatts: z.number().describe('The power consumption of the existing asset in watts.'),
      weightKg: z.number().describe('The weight of the existing asset in kilograms.'),
      networkPorts: z.number().describe('The number of network ports used by the existing asset.'),
    })
  ).describe('A list of existing assets in the rack with their locations and resource usage.'),
});

export type SuggestAssetPlacementInput = z.infer<typeof SuggestAssetPlacementInputSchema>;

const SuggestAssetPlacementOutputSchema = z.object({
  suggestedLocation: z.string().describe('The suggested location for the new asset in the rack (e.g., 10U).'),
  reasoning: z.string().describe('The reasoning behind the suggested placement, considering power, space, and network constraints.'),
  isPlacementPossible: z.boolean().describe('Indicates whether the placement is possible given the constraints.'),
});

export type SuggestAssetPlacementOutput = z.infer<typeof SuggestAssetPlacementOutputSchema>;

export async function suggestAssetPlacement(input: SuggestAssetPlacementInput): Promise<SuggestAssetPlacementOutput> {
  return suggestAssetPlacementFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestAssetPlacementPrompt',
  input: {schema: SuggestAssetPlacementInputSchema},
  output: {schema: SuggestAssetPlacementOutputSchema},
  prompt: `You are an expert data center manager tasked with suggesting the optimal placement for a new asset within a given rack.

  Analyze the following rack configuration and asset requirements to determine the best location for the new asset.

  Rack ID: {{{rackId}}}
  Asset Type: {{{assetType}}}
  Asset Power Requirement: {{{assetPowerRequirementWatts}}} Watts
  Asset Weight: {{{assetWeightKg}}} Kg
  Asset Network Ports: {{{assetNetworkPorts}}}

  Available Power: {{{availablePowerWatts}}} Watts
  Available Space: {{{availableSpaceUnits}}} U
  Available Network Ports: {{{availableNetworkPorts}}}

  Existing Assets:
  {{#each existingAssets}}
  - Location: {{{location}}}, Power Consumption: {{{powerConsumptionWatts}}} Watts, Weight: {{{weightKg}}} Kg, Network Ports: {{{networkPorts}}}
  {{/each}}

  Consider power, space, and network constraints when making your recommendation. If placement is not possible, explain why.

  Respond with the suggested location and a detailed reasoning.  If no location can satisfy the requirements, set isPlacementPossible to false and provide a detailed explanation.
  The location MUST be a number followed by the letter U (e.g. 10U).
`,
});

const suggestAssetPlacementFlow = ai.defineFlow(
  {
    name: 'suggestAssetPlacementFlow',
    inputSchema: SuggestAssetPlacementInputSchema,
    outputSchema: SuggestAssetPlacementOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
