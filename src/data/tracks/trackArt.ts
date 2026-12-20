import type { TrackId } from './tracks'

export type SkylineKind = 'city' | 'cranes' | 'stacks' | 'mountains' | 'mesas' | 'towers'
export type ForegroundKind = 'yard' | 'quay' | 'slag' | 'snow' | 'sand' | 'verge'
export type Weather = 'none' | 'rain' | 'embers' | 'snow' | 'dust'

/** Buildings and props on the midground strip, which is 620 art pixels wide and repeats. */
export type Landmark =
  | { kind: 'warehouse'; x: number; w: number; h: number; name: string; wall: string; lit: string }
  | { kind: 'billboard'; x: number; title: string; subtitle: string; face: string }
  | { kind: 'crane'; x: number; color: string }
  | { kind: 'containers'; x: number; colors: readonly string[] }
  | { kind: 'chimney'; x: number; h: number }
  | { kind: 'hangar'; x: number; w: number; name: string; wall: string }
  | { kind: 'controlTower'; x: number }
  | { kind: 'wagons'; x: number; colors: readonly string[] }
  | { kind: 'waterTower'; x: number }
  | { kind: 'flats'; x: number; w: number; h: number; wall: string }
  | { kind: 'roadSign'; x: number; text: string }

/** Everything that makes one track look different from another. Signs use capitals, digits and slashes only. */
export interface TrackArt {
  /** Top to bottom, in hard bands. */
  sky: readonly string[]
  stars: boolean
  /** Dark, lit and highlight edge, or null for a clear sky. */
  clouds: readonly [string, string, string] | null
  skyline: { kind: SkylineKind; color: string; detail: string }
  landmarks: readonly Landmark[]
  lights: { kind: 'floodlight' | 'streetlamp'; glow: string } | null
  boards: readonly (readonly [label: string, color: string])[]
  surface: { base: string; light: string; dark: string; lane: string; kerb: readonly [string, string] }
  foreground: ForegroundKind
  weather: Weather
}

export const trackArtById: Record<TrackId, TrackArt> = {
  industrial_raceway: {
    sky: ['#1c2136', '#2d2c4b', '#4b3559', '#7c4257', '#b55a40', '#e58828', '#f3bd5c'],
    stars: true,
    clouds: ['#5d4361', '#c46a52', '#f0a060'],
    skyline: { kind: 'city', color: '#3b2f4a', detail: '#d08a4a' },
    landmarks: [
      { kind: 'warehouse', x: 6, w: 112, h: 52, name: 'STEEL WORKS', wall: '#4a5f75', lit: '#e58828' },
      { kind: 'warehouse', x: 136, w: 78, h: 60, name: 'UNIT 7', wall: '#5a4a48', lit: '#e6bf2a' },
      { kind: 'billboard', x: 228, title: 'DOMINION', subtitle: 'RACE FUEL', face: '#7c1f24' },
      { kind: 'warehouse', x: 336, w: 130, h: 48, name: 'TURBINE HALL', wall: '#46607a', lit: '#41c9ff' },
      { kind: 'warehouse', x: 490, w: 94, h: 56, name: 'FOUNDRY', wall: '#5c5044', lit: '#e58828' },
    ],
    lights: { kind: 'floodlight', glow: '#c9b06a' },
    boards: [['NITROUS', '#41c9ff'], ['APEX OIL', '#e6bf2a'], ['IRONSIDE', '#d83a3a']],
    surface: { base: '#4b5056', light: '#575d64', dark: '#42474c', lane: '#e6bf2a', kerb: ['#d83a3a', '#e3e8ec'] },
    foreground: 'yard',
    weather: 'none',
  },
  harbour_docks: {
    sky: ['#05070f', '#0b1020', '#121a30', '#1a2640', '#22324d', '#2c3f5a', '#36506a'],
    stars: true,
    clouds: ['#141c2c', '#26344a', '#3e5270'],
    skyline: { kind: 'cranes', color: '#121a28', detail: '#d83a3a' },
    landmarks: [
      { kind: 'containers', x: 4, colors: ['#9c2730', '#3a4d60', '#e58828', '#2f8a52'] },
      { kind: 'crane', x: 122, color: '#e6bf2a' },
      { kind: 'warehouse', x: 206, w: 96, h: 50, name: 'PIER 9', wall: '#3a4d60', lit: '#41c9ff' },
      { kind: 'containers', x: 320, colors: ['#56708a', '#d83a3a', '#e6bf2a', '#1f5590'] },
      { kind: 'billboard', x: 432, title: 'ATLAS', subtitle: 'FREIGHT LINE', face: '#1f5590' },
      { kind: 'crane', x: 540, color: '#e58828' },
    ],
    lights: { kind: 'streetlamp', glow: '#d8a050' },
    boards: [['ATLAS', '#41c9ff'], ['PIER 9', '#e6bf2a'], ['TIDEMARK', '#e3e8ec']],
    surface: { base: '#2c3238', light: '#4c5c6c', dark: '#23282d', lane: '#e6bf2a', kerb: ['#e6bf2a', '#0d0e10'] },
    foreground: 'quay',
    weather: 'rain',
  },
  foundry_row: {
    sky: ['#1b0f0d', '#2e1712', '#4a2016', '#6e2b17', '#963a18', '#c4521c', '#e5782a'],
    stars: false,
    clouds: ['#2e2420', '#4a3a32', '#6a5448'],
    skyline: { kind: 'stacks', color: '#2a1a16', detail: '#ff8a3a' },
    landmarks: [
      { kind: 'chimney', x: 8, h: 74 },
      { kind: 'warehouse', x: 34, w: 110, h: 58, name: 'SMELTER', wall: '#5c4034', lit: '#e58828' },
      { kind: 'chimney', x: 160, h: 66 },
      { kind: 'billboard', x: 196, title: 'IRONSIDE', subtitle: 'CASTINGS', face: '#3e2a20' },
      { kind: 'warehouse', x: 312, w: 140, h: 50, name: 'ROLLING MILL', wall: '#4a4038', lit: '#e6bf2a' },
      { kind: 'chimney', x: 470, h: 78 },
      { kind: 'warehouse', x: 500, w: 100, h: 44, name: 'SLAG HEAP', wall: '#56463c', lit: '#d83a3a' },
    ],
    lights: { kind: 'floodlight', glow: '#e8a060' },
    boards: [['IRONSIDE', '#d83a3a'], ['SMELT CO', '#e58828'], ['APEX OIL', '#e6bf2a']],
    surface: { base: '#4f4842', light: '#635a52', dark: '#3e3732', lane: '#e58828', kerb: ['#e58828', '#0d0e10'] },
    foreground: 'slag',
    weather: 'embers',
  },
  frozen_rail_yard: {
    sky: ['#141a2e', '#1f2a44', '#2e3d5c', '#43567a', '#617398', '#8a9cbc', '#b8c6dc'],
    stars: true,
    clouds: ['#3a4766', '#5c6c8e', '#a8b6d0'],
    skyline: { kind: 'mountains', color: '#2c3854', detail: '#e3e8ec' },
    landmarks: [
      { kind: 'wagons', x: 4, colors: ['#7c1f24', '#3a4d60', '#8f4a12'] },
      { kind: 'waterTower', x: 196 },
      { kind: 'warehouse', x: 250, w: 92, h: 54, name: 'DEPOT 4', wall: '#4a5f75', lit: '#e6bf2a' },
      { kind: 'wagons', x: 360, colors: ['#2f8a52', '#7c1f24'] },
      { kind: 'billboard', x: 500, title: 'NORTHLINE', subtitle: 'FREIGHT', face: '#3a4d60' },
    ],
    lights: { kind: 'floodlight', glow: '#c8d8f0' },
    boards: [['NORTHLINE', '#e3e8ec'], ['DEPOT 4', '#e6bf2a'], ['ICEBOX', '#41c9ff']],
    surface: { base: '#5c6670', light: '#c3cad0', dark: '#47505a', lane: '#d83a3a', kerb: ['#d83a3a', '#e3e8ec'] },
    foreground: 'snow',
    weather: 'snow',
  },
  desert_airstrip: {
    sky: ['#3d7fc4', '#5a95d0', '#78acdc', '#98c2e6', '#b9d6ee', '#d9e8f2', '#f3e9c8'],
    stars: false,
    clouds: ['#a8bcd4', '#e8f0f6', '#ffffff'],
    skyline: { kind: 'mesas', color: '#b8734a', detail: '#8f4a12' },
    landmarks: [
      { kind: 'hangar', x: 8, w: 124, name: 'HANGAR 3', wall: '#a8b1b9' },
      { kind: 'controlTower', x: 150 },
      { kind: 'hangar', x: 200, w: 104, name: 'HANGAR 4', wall: '#8a939b' },
      { kind: 'billboard', x: 326, title: 'SKYHAWK', subtitle: 'AVIATION', face: '#1f5590' },
      { kind: 'hangar', x: 440, w: 150, name: 'CARGO', wall: '#9aa3ab' },
    ],
    lights: null,
    boards: [['SKYHAWK', '#41c9ff'], ['APEX OIL', '#e6bf2a'], ['DUSTBOWL', '#e58828']],
    surface: { base: '#9a958a', light: '#aea99d', dark: '#86817a', lane: '#e3e8ec', kerb: ['#e3e8ec', '#d83a3a'] },
    foreground: 'sand',
    weather: 'dust',
  },
  ring_road: {
    sky: ['#07080d', '#0e1018', '#161826', '#221f2e', '#332636', '#4a2f3a', '#66393c'],
    stars: true,
    clouds: ['#2a2030', '#3e2c3a', '#5a3a40'],
    skyline: { kind: 'towers', color: '#1a1c26', detail: '#e6bf2a' },
    landmarks: [
      { kind: 'flats', x: 4, w: 64, h: 78, wall: '#3a3f4a' },
      { kind: 'roadSign', x: 84, text: 'CITY 1' },
      { kind: 'flats', x: 176, w: 56, h: 70, wall: '#44404a' },
      { kind: 'billboard', x: 250, title: 'DOMINION', subtitle: 'RACE FUEL', face: '#7c1f24' },
      { kind: 'flats', x: 360, w: 72, h: 76, wall: '#363b46' },
      { kind: 'roadSign', x: 450, text: 'EXIT 4' },
      { kind: 'flats', x: 548, w: 60, h: 64, wall: '#40444e' },
    ],
    lights: { kind: 'streetlamp', glow: '#e8a040' },
    boards: [['RING ROAD', '#e6bf2a'], ['NITROUS', '#41c9ff'], ['IRONSIDE', '#d83a3a']],
    surface: { base: '#3a3d42', light: '#4a4e54', dark: '#2e3135', lane: '#e3e8ec', kerb: ['#d83a3a', '#e3e8ec'] },
    foreground: 'verge',
    weather: 'none',
  },
}
