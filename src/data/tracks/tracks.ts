export type TrackId =
  | 'industrial_raceway'
  | 'harbour_docks'
  | 'foundry_row'
  | 'frozen_rail_yard'
  | 'desert_airstrip'
  | 'ring_road'

export interface TrackDefinition {
  id: TrackId
  name: string
  locationLabel: string
  /** A word on what makes the track different, for the track picker. */
  conditions: string
  lengthMeters: number
  /** 1 is clean dry tarmac. Lower is slippery. */
  surfaceGrip: number
  /** 1 is normal air. Higher means more drag at speed. */
  windResistance: number
  /** Prize money compared with the quarter mile. Longer races take longer, so they pay more. */
  purseMultiplier: number
}

export const trackCatalogById: Record<TrackId, TrackDefinition> = {
  industrial_raceway: {
    id: 'industrial_raceway',
    name: 'Industrial Raceway',
    locationLabel: 'Quarter Mile // Floodlit Warehouses',
    conditions: 'Dry',
    lengthMeters: 402,
    surfaceGrip: 1,
    windResistance: 1,
    purseMultiplier: 1,
  },
  harbour_docks: {
    id: 'harbour_docks',
    name: 'Harbour Docks',
    locationLabel: 'Eighth Mile // Container Quay at Night',
    conditions: 'Wet',
    lengthMeters: 201,
    surfaceGrip: 0.93,
    windResistance: 1,
    purseMultiplier: 0.75,
  },
  foundry_row: {
    id: 'foundry_row',
    name: 'Foundry Row',
    locationLabel: '1000 Feet // Blast Furnaces',
    conditions: 'Hot tarmac',
    lengthMeters: 305,
    surfaceGrip: 1.03,
    windResistance: 1,
    purseMultiplier: 0.9,
  },
  frozen_rail_yard: {
    id: 'frozen_rail_yard',
    name: 'Frozen Rail Yard',
    locationLabel: '500 Metres // Freight Depot in the Snow',
    conditions: 'Icy',
    lengthMeters: 500,
    surfaceGrip: 0.86,
    windResistance: 1.05,
    purseMultiplier: 1.15,
  },
  desert_airstrip: {
    id: 'desert_airstrip',
    name: 'Desert Airstrip',
    locationLabel: 'Half Mile // Abandoned Runway',
    conditions: 'Thin air',
    lengthMeters: 804,
    surfaceGrip: 0.97,
    windResistance: 0.93,
    purseMultiplier: 1.4,
  },
  ring_road: {
    id: 'ring_road',
    name: 'Ring Road',
    locationLabel: 'One Kilometre // Closed Motorway',
    conditions: 'Top speed',
    lengthMeters: 1000,
    surfaceGrip: 1,
    windResistance: 1,
    purseMultiplier: 1.6,
  },
}

/** Shortest first, so the picker reads as a progression of distance. */
export const trackCatalog: readonly TrackDefinition[] = [
  trackCatalogById.harbour_docks,
  trackCatalogById.foundry_row,
  trackCatalogById.industrial_raceway,
  trackCatalogById.frozen_rail_yard,
  trackCatalogById.desert_airstrip,
  trackCatalogById.ring_road,
]

export const starterTrackId: TrackId = 'industrial_raceway'
