export type ScreenId = 'home' | 'racePrep' | 'garage' | 'race'

export type ActionStyle = 'primary' | 'secondary' | 'ghost'

export type ScreenActionType = 'navigate' | 'startRace' | 'endRace'

export interface ScreenActionConfig {
  id: string
  label: string
  style: ActionStyle
  type: ScreenActionType
  target?: ScreenId
}

export type TouchControlId = 'throttle' | 'shift' | 'nitrous'

export interface TouchControlConfig {
  id: TouchControlId
  label: string
  mode: 'hold' | 'tap'
  side: 'left' | 'right'
  /** KeyboardEvent.code values that trigger this control. */
  keyCodes: readonly string[]
  keyLabel: string
}

export interface ScreenConfig {
  id: ScreenId
  title: string
  subtitle: string
  actions: readonly ScreenActionConfig[]
  touchControls?: readonly TouchControlConfig[]
}

export const screenConfigById: Record<ScreenId, ScreenConfig> = {
  home: {
    id: 'home',
    title: 'Drag Dominion',
    subtitle: 'Quarter mile league',
    actions: [
      {
        id: 'home_go_race_prep',
        label: 'Race Prep',
        style: 'primary',
        type: 'navigate',
        target: 'racePrep',
      },
      {
        id: 'home_open_garage',
        label: 'Garage',
        style: 'secondary',
        type: 'navigate',
        target: 'garage',
      },
    ],
  },
  racePrep: {
    id: 'racePrep',
    title: 'Race Prep',
    subtitle: 'Finalize your launch setup',
    actions: [
      {
        id: 'prep_start_race',
        label: 'Stage Race',
        style: 'primary',
        type: 'startRace',
      },
      {
        id: 'prep_open_garage',
        label: 'Garage',
        style: 'secondary',
        type: 'navigate',
        target: 'garage',
      },
      {
        id: 'prep_back_home',
        label: 'Back Home',
        style: 'ghost',
        type: 'navigate',
        target: 'home',
      },
    ],
  },
  garage: {
    id: 'garage',
    title: 'Garage',
    subtitle: 'Select and prepare your car',
    actions: [
      {
        id: 'garage_to_prep',
        label: 'Back to Race Prep',
        style: 'primary',
        type: 'navigate',
        target: 'racePrep',
      },
      {
        id: 'garage_back_home',
        label: 'Home',
        style: 'ghost',
        type: 'navigate',
        target: 'home',
      },
    ],
  },
  race: {
    id: 'race',
    title: 'Industrial Raceway',
    subtitle: 'Quarter mile',
    actions: [
      {
        id: 'race_abort',
        label: 'Exit Run',
        style: 'ghost',
        type: 'endRace',
        target: 'racePrep',
      },
    ],
    touchControls: [
      {
        id: 'throttle',
        label: 'Throttle',
        keyCodes: ['KeyW', 'ArrowUp'],
        keyLabel: 'W',
        mode: 'hold',
        side: 'left',
      },
      {
        id: 'nitrous',
        label: 'Nitrous',
        keyCodes: ['KeyN'],
        keyLabel: 'N',
        mode: 'tap',
        side: 'right',
      },
      {
        id: 'shift',
        label: 'Shift',
        keyCodes: ['KeyD', 'ArrowRight'],
        keyLabel: 'D',
        mode: 'tap',
        side: 'right',
      },
    ],
  },
}
