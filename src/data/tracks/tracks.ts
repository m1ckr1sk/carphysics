export type TrackId = 'industrial_raceway'

export interface TrackDefinition {
  id: TrackId
  name: string
  locationLabel: string
  lengthMeters: number
  surfaceGrip: number
  windResistance: number
}

export const trackCatalogById: Record<TrackId, TrackDefinition> = {
  industrial_raceway: {
    id: 'industrial_raceway',
    name: 'Industrial Raceway',
    locationLabel: 'Quarter Mile // Floodlit Warehouses',
    lengthMeters: 402,
    surfaceGrip: 1,
    windResistance: 1,
  },
}

export const trackCatalog: readonly TrackDefinition[] = [
  trackCatalogById.industrial_raceway,
]

export const starterTrackId: TrackId = 'industrial_raceway'
