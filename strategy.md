# Drag Dominion Engineering Standards

## Purpose

This document defines the software architecture, coding standards, development practices, and technical principles for Drag Dominion.

The primary goals are:

- Maintainability
- Testability
- Extensibility
- Performance
- Mobile optimization
- Content-driven expansion

Any implementation decision should prioritize long-term maintainability over short-term convenience.

---

# Core Engineering Principles

## 1. Data-Driven Design

Game content must be data-driven wherever possible.

Never hard-code:

- Cars
- Tracks
- Upgrades
- Gear ratios
- Opponents
- Economy values
- Rewards

Instead use configuration files or databases.

### Example

Bad

```javascript
if(car === "Starter") {
  maxSpeed = 120;
}
```

Good

```javascript
car.maxSpeed
```

Loaded from:

```json
{
  "id": "starter_hatch",
  "maxSpeed": 120
}
```

Benefits:

- Faster balancing
- Easier content creation
- Reduced code changes

---

## 2. Separation of Concerns

Every module should have one responsibility.

Examples:

### Race System

Responsible for:

- Race state
- Timing
- Results

Not responsible for:

- Rendering
- Economy
- Saving

---

### Economy System

Responsible for:

- Currency
- Purchases
- Rewards

Not responsible for:

- Physics
- Racing logic

---

### Vehicle System

Responsible for:

- Car statistics
- Upgrades
- Performance calculations

Not responsible for:

- UI
- Persistence

---

## 3. Composition Over Inheritance

Avoid deep inheritance hierarchies.

Bad

```text
Vehicle
 └── Car
      └── SportsCar
            └── TurboSportsCar
```

Prefer:

```text
Vehicle
  + Engine
  + Transmission
  + Tyres
  + Nitrous
  + Aero
```

Benefits:

- Easier balancing
- Reusable systems
- Reduced complexity

---

## 4. Deterministic Gameplay

Race outcomes should be reproducible.

Given:

- Same car
- Same upgrades
- Same inputs

Results should be identical.

Randomness should be limited to:

- Opponent generation
- Rewards
- Cosmetic effects

Never core race calculations.

---

# Recommended Technical Stack

## Frontend

Phase 1

- TypeScript
- React
- Vite

UI

- React
- Zustand State Management

Rendering

- Phaser 3

Benefits:

- Fast development
- Mobile browser support
- Large ecosystem

---

## Future Mobile Packaging

- Capacitor

Allows deployment to:

- Android
- iOS
- Web

Without rewriting game logic.

---

# Project Structure

```text
src/

  game/

    race/
    cars/
    tracks/
    upgrades/
    economy/
    progression/
    tuning/
    ai/

  ui/

    screens/
    components/
    widgets/

  data/

    cars/
    tracks/
    upgrades/

  services/

    save/
    audio/
    analytics/

  engine/

    physics/
    simulation/
    events/

  tests/
```

---

# Architecture Overview

```text
UI Layer
    |
Application Layer
    |
Game Services
    |
Simulation Engine
    |
Configuration Data
```

Dependencies should flow downward only.

Lower layers must never reference upper layers.

---

# Game Simulation Architecture

## Race Engine

The race engine should be completely isolated.

Inputs:

- Vehicle
- Upgrades
- Gear ratios
- Player actions

Outputs:

- Speed
- Distance
- ET
- Terminal speed

No UI code allowed.

No rendering code allowed.

The race engine should be testable from automated tests.

---

## Event Driven Design

Use events between systems.

Examples

```text
RACE_STARTED

SHIFT_PERFECT

SHIFT_GOOD

LAUNCH_PERFECT

RACE_COMPLETED

PURCHASE_COMPLETED
```

Modules listen for events rather than directly calling each other.

Benefits:

- Cleaner architecture
- Easier expansion
- Better analytics support

---

# Vehicle Architecture

## Base Stats

Every car contains:

```typescript
interface VehicleStats {
  horsepower: number;
  weight: number;
  dragCoefficient: number;
  traction: number;
  launchGrip: number;
  gearing: GearSet;
}
```

---

## Modification System

Upgrades should modify stats.

Example

```typescript
finalHorsepower =
    baseHorsepower *
    turboModifier *
    ecuModifier;
```

Never overwrite base stats.

Always apply modifiers.

---

## Upgrade Types

Engine

Transmission

Tyres

Aerodynamics

Nitrous

Weight Reduction

Electronics

Future upgrades should require:

- New data
- No engine modifications

---

# Tuning Architecture

Separate:

## Car Definition

Factory values.

## Car Ownership

Player upgrades.

## Active Tune

Current race setup.

Example:

```text
Starter Hatch
    |
Player Upgrades
    |
Current Tune
```

This allows multiple tune presets later.

---

# Track Architecture

Track data should be externalized.

Example:

```json
{
  "id": "industrial_raceway",
  "length": 402,
  "surfaceGrip": 1.0,
  "windResistance": 1.0
}
```

Future tracks should require no code changes.

---

# Save Game Design

Use versioned save files.

Example

```json
{
  "version": 1,
  "player": {}
}
```

Benefits:

- Future migrations
- Backward compatibility

---

# Performance Guidelines

Target:

### Mobile

60 FPS

### Desktop

120 FPS where available

---

Avoid

- Unnecessary re-renders
- Large object allocations per frame
- Polling loops
- Frequent garbage collection spikes

---

Use

- Object pooling
- Fixed game tick
- Efficient sprite batching

---

# UI Guidelines

Game state should never be stored directly inside UI components.

Bad

```typescript
const money = useState(...)
```

Good

```typescript
const money = useGameStore(...)
```

UI displays state.

Stores own state.

---

# State Management

Separate stores.

```text
Player Store
Race Store
Garage Store
Settings Store
Audio Store
```

Avoid monolithic global state.

---

# Testing Requirements

## Unit Testing

Required for:

- Physics calculations
- Upgrade calculations
- Economy calculations
- Gear ratio calculations

Coverage goal:

80%+

---

## Integration Testing

Required for:

- Race start
- Race completion
- Vehicle purchases
- Upgrade purchases
- Saving

---

## Regression Testing

Every race calculation bug becomes an automated test.

Never fix the same bug twice.

---

# Coding Standards

## Language

TypeScript Strict Mode Mandatory

No JavaScript files.

---

## Naming

Classes

```typescript
VehicleService
RaceEngine
EconomyManager
```

Methods

```typescript
calculateSpeed()
purchaseUpgrade()
performShift()
```

Variables

```typescript
currentSpeed
playerMoney
gearRatio
```

---

## Constants

Never use magic numbers.

Bad

```typescript
rpm += 500;
```

Good

```typescript
rpm += RPM_SHIFT_INCREMENT;
```

---

## Functions

Target:

- Less than 50 lines
- Single responsibility

If difficult to explain in one sentence,
split the function.

---

# Telemetry and Analytics

Collect:

- Vehicle usage
- Upgrade popularity
- Shift accuracy
- Race completion rates
- Session length

This data should influence balancing decisions.

Never hard-code balance assumptions.

Measure actual player behaviour.

---

# Future Features

The architecture must support:

- Additional tracks
- Multiplayer racing
- Ghost racers
- Daily events
- Seasons
- Clubs
- Leaderboards
- PvP ladders
- Cloud saves
- Cross-platform accounts

Without requiring core simulation rewrites.

---

# Definition of Done

A feature is complete only when:

- Code reviewed
- Unit tested
- Integration tested
- Mobile tested
- Performance validated
- Documentation updated
- No TypeScript errors
- No console warnings

Code that merely works is not finished.
Maintainable, tested, documented code is finished.