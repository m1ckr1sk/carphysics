import { carCatalog, carCatalogById } from './data/cars/cars'
import { screenConfigById, type ScreenActionConfig } from './data/screens/screenConfig'
import { trackCatalogById } from './data/tracks/tracks'
import { upgradeCatalog } from './data/upgrades/upgrades'
import { GarageScreen } from './ui/screens/GarageScreen'
import { HomeScreen } from './ui/screens/HomeScreen'
import { RacePrepScreen } from './ui/screens/RacePrepScreen'
import { RaceScreen } from './ui/screens/RaceScreen'
import { useGarageStore } from './ui/stores/garageStore'
import { useNavigationStore } from './ui/stores/navigationStore'
import { usePlayerStore } from './ui/stores/playerStore'
import { purchaseCar } from './ui/stores/purchases'
import { useRaceStore } from './ui/stores/raceStore'

const App = () => {
  const currentScreen = useNavigationStore((state) => state.currentScreen)
  const setCurrentScreen = useNavigationStore((state) => state.setCurrentScreen)

  const selectedCarId = useGarageStore((state) => state.selectedCarId)
  const ownedCarIds = useGarageStore((state) => state.ownedCarIds)
  const selectCar = useGarageStore((state) => state.selectCar)

  const cash = usePlayerStore((state) => state.cash)
  const reputation = usePlayerStore((state) => state.reputation)
  const wins = usePlayerStore((state) => state.wins)
  const losses = usePlayerStore((state) => state.losses)

  const selectedTrackId = useRaceStore((state) => state.selectedTrackId)
  const raceStatus = useRaceStore((state) => state.status)
  const telemetry = useRaceStore((state) => state.telemetry)
  const throttlePressed = useRaceStore((state) => state.throttlePressed)
  const cashWon = useRaceStore((state) => state.cashWon)
  const stageRace = useRaceStore((state) => state.stageRace)
  const setThrottlePressed = useRaceStore((state) => state.setThrottlePressed)
  const triggerShift = useRaceStore((state) => state.triggerShift)
  const triggerNitrous = useRaceStore((state) => state.triggerNitrous)
  const stopRace = useRaceStore((state) => state.stopRace)

  const selectedCar = carCatalogById[selectedCarId]
  const selectedTrack = trackCatalogById[selectedTrackId]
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
      stageRace(selectedCar, selectedTrack)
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
          cash={cash}
          reputation={reputation}
          wins={wins}
          losses={losses}
          onAction={handleAction}
        />
      )}

      {currentScreen === 'racePrep' && (
        <RacePrepScreen
          config={screenConfig}
          selectedCar={selectedCar}
          selectedTrack={selectedTrack}
          onAction={handleAction}
        />
      )}

      {currentScreen === 'garage' && (
        <GarageScreen
          cash={cash}
          config={screenConfig}
          cars={carCatalog}
          selectedCarId={selectedCarId}
          ownedCarIds={ownedCarIds}
          upgrades={upgradeCatalog}
          onSelectCar={selectCar}
          onBuyCar={purchaseCar}
          onAction={handleAction}
        />
      )}

      {currentScreen === 'race' && (
        <RaceScreen
          config={screenConfig}
          selectedCar={selectedCar}
          selectedTrack={selectedTrack}
          raceStatus={raceStatus}
          telemetry={telemetry}
          throttlePressed={throttlePressed}
          cashWon={cashWon}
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
