# Drag Dominion Player Guide

This guide explains how to start the game and how to play the current drag racing prototype.

## Requirements

- Node.js 18 or newer
- npm
- A modern web browser

## Start the game

1. Open a terminal in the project folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the app:

   ```bash
   npm run dev -- --host 0.0.0.0
   ```

4. Open the URL shown in the terminal, usually:

   ```text
   http://localhost:5173
   ```

5. The game should load in the browser.

## Create a production build

```bash
npm run build
```

To preview the built version:

```bash
npm run preview -- --host 0.0.0.0
```

## How to play

### 1. Choose a car and track

From the game flow, select:

- a starter or owned car
- a race track
- the race mode or prep screen

#### Tracks

Pick a track at the top of race prep with the arrow buttons. Each has its own length, surface and scenery, and longer tracks pay more.

| Track | Length | Conditions | Prize money |
| --- | --- | --- | --- |
| Harbour Docks | 201m | Wet, so less grip at launch | 0.75x |
| Foundry Row | 305m | Hot tarmac, a little more grip | 0.9x |
| Industrial Raceway | 402m | Dry | 1x |
| Frozen Rail Yard | 500m | Icy and cold, so less grip and more drag | 1.15x |
| Desert Airstrip | 804m | Thin air, so less drag at speed | 1.4x |
| Ring Road | 1000m | A test of top speed | 1.6x |

Short tracks reward reactions and launch grip. Long tracks reward power and aero. Every rival races on whichever track you pick.

### 2. Start the race

Tap or click the start button on the race prep screen. The start lights go red, amber, then green.

Press the throttle on green. The clock starts on green, so a quick press means a better reaction time. Amber lasts a different time in every race, so watch the light instead of counting.

If you press before green, the wheels spin: the car waits on the line, then launches with less grip for about a second. Letting go before green does not undo it.

### 3. Control the car

The current prototype is designed for mobile-first play using on-screen buttons:

- Hold the throttle button to accelerate.
- Tap the shift button when the engine reaches the correct RPM.
- Tap nitrous for a short burst of extra power, but only while you hold the throttle. Each burst uses a fifth of the bottle, and the bottle does not refill during a race.

On a computer, drive with the keyboard:

| Control | Keys |
| --- | --- |
| Throttle (hold) | W or Up arrow |
| Shift | D or Right arrow |
| Nitrous | N |

The current UI is touch-friendly and works well on phones and tablets. With a mouse you can only press one button at a time, so use the keyboard, or hold the throttle key and click the rest.

### 4. Race goal

Beat your rival to the end of the quarter mile. Each rival has their own car, upgrades and driving skill, and all three improve as you climb.

The league ladder has 12 rivals in four ranks. Beat a rival to unlock the next one. You can go back and race anyone you have already beaten. On the race prep screen, tap a rank to see its rivals.

| Rank | Rivals | Cars | Winner's cash | Reputation |
| --- | --- | --- | --- | --- |
| Rookie | Sparks Malone, Dex Rivet, Mags Ferro | Starter Hatch | 1x to 1.25x | +5 to +8 |
| Club | Nico Brandt, Queenie Sharp, Greta Volt | Starter Hatch, then Bolt Coupe | 1.5x to 1.8x | +10 to +15 |
| Pro | Otto Krank, Vera Blitz, Iron Tanaka | Bolt Coupe | 2x to 2.5x | +20 to +30 |
| Champion | Baron Sludge, Silk Marchetti, Duchess Krane | Night Stallion | 3x to 4x | +40 to +75 |

Race prep compares your car with your rival's and shows the time they usually run. Their reactions vary a little, so that time does too. If you cannot match it, fit upgrades, buy a faster car, or race a beaten rival again for cash.

Your opponent runs in the far lane. The red marker on the progress bar shows where they are. If they leave the screen, a plate shows how far ahead (red) or behind (green) they are.

The winner is whoever takes less time from green, so a quick reaction counts.

To do that, you need to:

- launch cleanly
- keep traction under control
- shift at the right RPM
- avoid missed or poorly timed gear changes

### 5. Win and upgrade

After the run:

- see whether you won, by how much, and how to improve
- collect your cash. The loser still earns 55% of the basic purse, whoever they raced
- buy a new car in the garage once you have the cash. You start with the Starter Hatch. Cars you cannot afford yet show as silhouettes with the amount you still need
- fit upgrades to your selected car in the garage
- race again to keep progressing

#### Nitrous

Each car has its own nitrous bottle. Gas you use is gone, even if you leave a race early, so top up in the garage between races. A refill costs $250 for each burst's worth of gas, or $1,250 for an empty bottle. Race prep shows how much your bottle holds. New cars come with a full bottle.

Your rivals bring their own nitrous.

#### Upgrades

There are five areas to upgrade, each with three stages. Stages are fitted in order and each adds to the last. Parts stay on the car you fitted them to, and cannot be sold or moved.

| Area | What it does | Cost of stages 1, 2 and 3 |
| --- | --- | --- |
| Engine | More power all the way down the strip | $1,800, $5,200, $12,000 |
| Tyres | More grip, so more of the power reaches the track | $1,400, $4,200, $9,500 |
| Transmission | Good and perfect shifts gain more speed | $2,200, $4,800, $10,500 |
| Nitrous | Each burst pushes harder | $1,600, $4,600, $10,000 |
| Aero | Less drag at high speed, and stage 2 saves weight | $1,500, $4,400, $9,800 |

The specification panel shows the effect: green lights are what your parts have added. Engine, tyre and aero parts also show on the car.

### 6. Sound

The music and sound effects start the first time you tap or press a key, because browsers block sound before that.

The speaker button, on the home screen and during races, steps through music and effects, effects only, and off. The M key does the same on any screen. Your choice is saved.

### 7. Saving

The game saves automatically in your browser: cash, reputation, win/loss record, ladder progress, owned cars, fitted upgrades, nitrous left in each bottle and selected car. There is no save button.

- The save belongs to one browser on one device. It does not follow you elsewhere.
- Clearing site data, or playing in a private window, loses the save.
- A different address or port, such as `localhost:5173` and `localhost:4173`, has its own save.
- To start again, clear the site data for the game in your browser settings.

## Good driving habits

- Do not mash the throttle at launch; this can cause wheelspin.
- Watch the shift lights and tachometer. Shift when they turn green (7600-8400 RPM) for a perfect shift.
- Avoid early or late shifts; they cost speed.
- Keep the launch smooth to improve traction and time.

## Troubleshooting

### The app is not starting

- Make sure Node.js is installed: `node -v`
- Run `npm install` again if dependencies are missing
- Check that no other service is already using the Vite port

### The page is blank or broken

- Stop the dev server and restart it
- Refresh the browser
- Make sure you are using the correct local URL from the terminal output

## Developer telemetry

Race telemetry is hidden from players. Add `?debug` to the URL to show it, for example `http://localhost:5173/?debug`.

## Project commands

```bash
npm run dev
npm run build
npm run preview
npm run test
```

## Notes

This is an early prototype of Drag Dominion. The core loop is in place, and the project is meant to expand with more cars, tracks, tuning, progression, and polish over time.
