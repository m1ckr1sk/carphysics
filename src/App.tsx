import { useMemo } from 'react'

import { carCatalog, carCatalogById } from './data/cars/cars'
import { screenConfigById, type ScreenActionConfig } from './data/screens/screenConfig'
import { trackCatalogById } from './data/tracks/tracks'
import { getCurrentRival, getLadder, isChampion } from './game/league/ladder'
import { tuneCar } from './game/upgrades/tuning'
import { GarageScreen } from './ui/screens/GarageScreen'
import { HomeScreen } from './ui/screens/HomeScreen'
import { RacePrepScreen } from './ui/screens/RacePrepScreen'
import { RaceScreen } from './ui/screens/RaceScreen'
import { getNitrousCharge, useGarageStore } from './ui/stores/garageStore'
import { useLeagueStore } from './ui/stores/leagueStore'
import { useNavigationStore } from './ui/stores/navigationStore'
import { usePlayerStore } from './ui/stores/playerStore'
import { purchaseCar, purchaseUpgrade, refillNitrous } from './ui/stores/purchases'
import { useRaceStore } from './ui/stores/raceStore'

const App = () => {
  const currentScreen = useNavigationStore((state) => state.currentScreen)
  const setCurrentScreen = useNavigationStore((state) => state.setCurrentScreen)

  const selectedCarId = useGarageStore((state) => state.selectedCarId)
  const ownedCarIds = useGarageStore((state) => state.ownedCarIds)
  const upgradeLevels = useGarageStore((state) => state.upgradeLevels[selectedCarId])
  const nitrousCharge = useGarageStore((state) => getNitrousCharge(state, selectedCarId))
  const selectCar = useGarageStore((state) => state.selectCar)

  const cash = usePlayerStore((state) => state.cash)
  const reputation = usePlayerStore((state) => state.reputation)
  const wins = usePlayerStore((state) => state.wins)
  const losses = usePlayerStore((state) => state.losses)

  const beatenRivalIds = useLeagueStore((state) => state.beatenRivalIds)
  const pickedRivalId = useLeagueStore((state) => state.pickedRivalId)
  const pickRival = useLeagueStore((state) => state.pickRival)

  const selectedTrackId = useRaceStore((state) => state.selectedTrackId)
  const setSelectedTrack = useRaceStore((state) => state.setSelectedTrack)
  const raceStatus = useRaceStore((state) => state.status)
  const telemetry = useRaceStore((state) => state.telemetry)
  const throttlePressed = useRaceStore((state) => state.throttlePressed)
  const opponent = useRaceStore((state) => state.opponent)
  const opponentRun = useRaceStore((state) => state.opponentRun)
  const outcome = useRaceStore((state) => state.outcome)
  const promotion = useRaceStore((state) => state.promotion)
  const stageRace = useRaceStore((state) => state.stageRace)
  const setThrottlePressed = useRaceStore((state) => state.setThrottlePressed)
  const triggerShift = useRaceStore((state) => state.triggerShift)
  const triggerNitrous = useRaceStore((state) => state.triggerNitrous)
  const stopRace = useRaceStore((state) => state.stopRace)

  const selectedCar = useMemo(() => tuneCar(carCatalogById[selectedCarId], upgradeLevels), [selectedCarId, upgradeLevels])
  const selectedTrack = trackCatalogById[selectedTrackId]
  const nextRival = getCurrentRival(beatenRivalIds, pickedRivalId)
  const screenConfig = screenConfigById[currentScreen]

  const handleAction = (action: ScreenActionConfig): void => {
    if (action.type === 'navigate' && action.target !== undefined) {
      if (currentScreen === 'race') {
        stopRace()
      }
      setCurrentScreen(action.target)
      return
    }

    if (action.type === 'startRace') {
      stageRace(selectedCar, selectedTrack, nextRival, nitrousCharge)
      setCurrentScreen('race')
      return
    }

    if (action.type === 'endRace') {
      stopRace()
      setCurrentScreen(action.target ?? 'racePrep')
    }
  }

  return (
    <main className="app-shell">
      {currentScreen === 'home' && (
        <HomeScreen
          config={screenConfig}
          selectedCar={selectedCar}
          selectedTrack={selectedTrack}
          rival={nextRival}
          isLeagueChampion={isChampion(beatenRivalIds)}
          cash={cash}
          reputation={reputation}
          wins={wins}
          losses={losses}
          onAction={handleAction}
        />
      )}

      {currentScreen === 'racePrep' && (
        <RacePrepScreen
          ladder={getLadder(beatenRivalIds)}
          rival={nextRival}
          onPickRival={pickRival}
          onPickTrack={setSelectedTrack}
          config={screenConfig}
          selectedCar={selectedCar}
          selectedTrack={selectedTrack}
          nitrousCharge={nitrousCharge}
          onAction={handleAction}
        />
      )}

      {currentScreen === 'garage' && (
        <GarageScreen
          cash={cash}
          config={screenConfig}
          cars={carCatalog}
          selectedCar={selectedCar}
          selectedTrack={selectedTrack}
          ownedCarIds={ownedCarIds}
          onSelectCar={selectCar}
          onBuyCar={purchaseCar}
          onBuyUpgrade={(category) => purchaseUpgrade(selectedCarId, category)}
          nitrousCharge={nitrousCharge}
          onRefillNitrous={() => refillNitrous(selectedCarId)}
          onAction={handleAction}
        />
      )}

      {currentScreen === 'race' && opponent && (
        <RaceScreen
          config={screenConfig}
          selectedCar={selectedCar}
          selectedTrack={selectedTrack}
          raceStatus={raceStatus}
          telemetry={telemetry}
          throttlePressed={throttlePressed}
          opponent={opponent}
          opponentRun={opponentRun}
          outcome={outcome}
          promotion={promotion}
          onAction={handleAction}
          onThrottleChange={setThrottlePressed}
          onShift={triggerShift}
          onNitrous={triggerNitrous}
        />
      )}
    </main>
  )
}

export default App
