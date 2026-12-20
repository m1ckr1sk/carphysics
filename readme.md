# Game Design Brief: Drag Dominion

## Overview

**Drag Dominion** is a mobile\-first 2D drag racing game where players compete in short, high\-intensity races focused on reaction times, gear changes, and vehicle tuning.

Players start with an entry\-level street car and earn money through races. Earnings can be invested into vehicle upgrades, performance modifications, and purchasing higher\-tier cars. Success depends on mastering launches, timing gear shifts perfectly, and building an optimized vehicle setup for each race.

The game launches as a mobile\-optimized web application but is architected for future deployment to native mobile platforms.

---

# Core Gameplay

## Race Format

Races take place on a side\-scrolling 2D track.

- Cars race from left to right.
- The camera follows the player's car.
- Animated scrolling backgrounds create a sense of speed.
- Typical race length: 
    - Quarter Mile (402m)
    - Approximate duration: 8\-20 seconds

Each race is decided by:

### 1\. Launch Reaction

At race start:

- Countdown lights appear.
- Player must press and hold the accelerator (Space Bar or Touch Pedal).
- Pressing too early causes a false start.
- Pressing too late hurts reaction time.

Reaction time contributes to final race performance.

---

### 2\. Accelerator Control

The accelerator is not simply on/off.

Excessive throttle at launch can generate wheelspin.

Players must balance:

- Engine power
- Traction
- Surface grip

A poorly tuned high\-powered car may lose significant time from wheelspin during launch.

---

### 3\. Gear Shifting

The player changes gears manually.

Controls:

- Accelerate: Hold Space / Touch Pedal
- Shift Gear: Shift Key / Touch Shift Button

Each vehicle has:

- Maximum 6 gears
- Customizable gear ratios

Players should shift within the vehicle's optimal RPM range.

Results:

| Timing | Result |
| --- | --- |
| Perfect Shift | Maximum acceleration |
| Good Shift | Minor performance loss |
| Late Shift | Reduced acceleration |
| Early Shift | Engine bogging |
| Missed Shift | Significant time loss |

Perfect shifts provide satisfying visual and audio feedback.

---

# Progression Loop

Race → Earn Money → Upgrade Vehicle → Win Better Races → Unlock Better Cars

This loop should remain the primary driver of engagement.

---

# Vehicle System

## Car Tiers

Cars are organized into progression tiers.

### Tier 1 \- Starter Street Cars

Examples:

- Hatchbacks
- Small coupes
- Basic sedans

Characteristics:

- Low power
- Forgiving handling
- Cheap upgrades

---

### Tier 2 \- Tuned Street Cars

Examples:

- Hot hatches
- Sports coupes
- Light performance vehicles

Characteristics:

- Greater tuning flexibility
- More sensitive shifting

---

### Tier 3 \- High Performance Cars

Examples:

- Modern sports cars
- Muscle cars
- High\-powered imports

Characteristics:

- Expensive upgrades
- Requires tuning skill

---

### Tier 4 \- Exotic and Professional

Examples:

- Supercars
- Hypercars
- Drag\-prepared machines

Characteristics:

- Highest performance
- Demands precise launches and shifts

---

# Upgrade System

Upgrades affect underlying vehicle statistics.

## Engine

Improves:

- Horsepower
- Top speed
- Torque

Upgrade examples:

- Air intake
- ECU tuning
- Turbocharger
- Supercharger
- Internal engine build

---

## Traction

Improves:

- Grip
- Launch consistency

Upgrade examples:

- Street tyres
- Performance tyres
- Drag slicks
- Suspension tuning

---

## Aerodynamics

Reduces drag.

Upgrade examples:

- Body kits
- Underbody improvements
- Weight reduction packages

Benefits:

- Higher top\-end performance
- Better high\-speed acceleration

---

## Transmission

Improves:

- Shift speed
- Gear efficiency

Upgrade examples:

- Performance clutch
- Short shifter
- Sequential gearbox

---

## Nitrous

Temporary power boost.

Options:

- Small Shot
- Medium Shot
- Large Shot

Strategic activation can determine race outcomes.

---

# Vehicle Tuning

Each vehicle supports tuning.

## Adjustable Gear Ratios

Players can modify:

- Final drive ratio
- Individual gear ratios

Constraints:

- Maximum six forward gears
- Each car starts with manufacturer defaults

This allows optimization for:

- Quick launches
- Quarter mile racing
- Future track types

---

## Future Tuning Possibilities

- Tyre pressure
- Suspension stiffness
- Launch RPM limiter
- Weight distribution

---

# Economy

## Currency

Single soft currency earned through:

- Race winnings
- Streak bonuses
- Daily rewards
- Achievement completion

---

## Spending Priorities

Players choose between:

- Upgrading current car
- Saving for a better car
- Experimental tuning setups

This creates meaningful progression decisions.

---

# Tracks

## Initial Release

One drag strip:

### Industrial Raceway

Visual themes:

- Warehouses
- Industrial buildings
- Barriers
- Floodlights

Supports:

- Day mode
- Night mode

Distance:

- Quarter mile

---

## Future Expansion

Track system should support adding tracks without redesigning gameplay systems.

Potential additions:

### Desert Airstrip

High temperatures affecting traction.

### City Night Strip

Illegal street\-racing aesthetic.

### Coastal Raceway

Strong environmental visuals.

### Professional Drag Arena

Crowds, grandstands, sponsorships.

---

# Mobile Design

## Primary Goals

- One\-handed play capability.
- Sessions under 60 seconds.
- Instant restart after race.
- Minimal menus.

---

## Touch Controls

Left Side:

- Accelerator pedal

Right Side:

- Shift button

Optional:

- Nitrous button

All controls must work comfortably in portrait orientation.

---

# Win Conditions

Victory rewards:

- Cash
- Experience
- Reputation

Defeat still grants:

- Small participation income
- Performance statistics
- Tuning insights

This prevents progression dead\-ends.

---

# Retention Features

## Daily Challenges

Examples:

- Win 3 races
- Perform 10 perfect shifts
- Beat a reaction time target

---

## Career Progression

Players advance through leagues:

1. Amateur League
2. Street League
3. Regional League
4. National League
5. Elite Drag Series

Each unlocks:

- New opponents
- New vehicles
- Higher payouts

---

# Technical Architecture Considerations

The game should be designed around data\-driven content.

Track, vehicle, upgrade, and tuning data should be stored separately from game logic so future additions can be introduced without major code changes.

Suggested systems:

- Vehicle Database
- Upgrade Database
- Track Database
- Economy System
- Race Physics Engine
- Save/Profile System

This architecture will allow rapid expansion of vehicles, tracks, upgrades, seasons, and events while keeping the core gameplay loop unchanged.

---

# MVP Scope (Version 1.0)

### Race System

- Single lane drag races
- Launch timing
- Gear shifting
- Basic vehicle physics

### Content

- 10 vehicles
- 1 track
- 20 upgrade components

### Economy

- Race rewards
- Vehicle purchases
- Upgrade purchases

### Platform

- Mobile\-optimized web application
- Responsive touch controls
- Local save support

The MVP should focus on creating a highly satisfying "one more race" gameplay loop before expanding into additional tracks, multiplayer, events, or advanced tuning mechanics.


---

# Current Engineering Foundation (TypeScript Backend Simulation Scaffold)

The repository now includes an initial backend/simulation scaffold aligned with the architecture strategy:

- `src/domain/race/` contains race domain types, a pure race engine contract, deterministic simulation engine, and reusable calculations.
- `src/data/` contains sample data-driven definitions for vehicles, tracks, and upgrades.
- `src/services/progression/` contains a progression service placeholder for race reward calculation.
- `tests/` includes unit tests for deterministic race outcomes, torque/traction calculations, and shift quality grading.

Local validation commands:

- `npm run typecheck`
- `npm test`

---

## Frontend Prototype (Vite + React)

The repository now includes a Vite + React + TypeScript frontend skeleton for the initial game flow.

### Run locally

```bash
npm install
npm run dev
```

### Implemented first-pass flow

- Home screen
- Race prep screen
- Garage screen
- Race screen with HUD overlay and touch controls

### Architecture notes

- State is stored in dedicated Zustand stores (`navigation`, `garage`, `player`, `race`).
- UI components live under `src/ui`.
- Placeholder race simulation logic is isolated under `src/game/race` and can be replaced by the real race engine without rewriting screen components.
- Screen and touch control definitions are data-driven via `src/data/screens/screenConfig.ts`.
- Placeholder content and art assets are externalized in `src/data/*` and `public/assets/*`.
