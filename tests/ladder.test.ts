import { afterEach, describe, expect, it } from 'vitest'

import { opponentCatalog } from '../src/data/opponents/opponents.js'
import { getCurrentRival, getLadder, getPromotion, groupByRank, isChampion } from '../src/game/league/ladder.js'
import { SAVE_KEY } from '../src/services/save/saveGame.js'
import { useLeagueStore } from '../src/ui/stores/leagueStore.js'
import { startPersistence } from '../src/ui/stores/persistence.js'

const ids = opponentCatalog.map(({ id }) => id)
const [rookie = '', club = '', pro = ''] = ids
const league = () => useLeagueStore.getState()
const current = () => getCurrentRival(league().beatenRivalIds, league().pickedRivalId).id
const reset = () => useLeagueStore.setState(useLeagueStore.getInitialState(), true)
afterEach(reset)

describe('league ladder', () => {
  it('starts with only the first rival open', () => {
    expect(getLadder([]).map(({ state }) => state)).toEqual(['open', ...ids.slice(1).map(() => 'locked')])
    expect(current()).toBe(rookie)
  })

  it('pays more and earns more reputation on every rung', () => {
    for (const key of ['payoutMultiplier', 'reputation'] as const) {
      const values = opponentCatalog.map((opponent) => opponent[key])
      expect(new Set(values).size).toBe(values.length)
      expect(values).toEqual([...values].sort((a, b) => a - b))
    }
  })

  it('unlocks one rival per first win, ending with the title', () => {
    ids.forEach((id, index) => {
      expect(current()).toBe(id)
      const promotion = league().recordWin(id)
      const next = opponentCatalog[index + 1]
      expect(promotion).toEqual(next ? { kind: 'unlocked', opponent: next } : { kind: 'title' })
    })
    expect(isChampion(league().beatenRivalIds)).toBe(true)
    expect(current()).toBe(ids[ids.length - 1])
  })

  it('lets the player race beaten rivals again, without another promotion', () => {
    league().recordWin(rookie)
    league().pickRival(rookie)
    expect(current()).toBe(rookie)
    expect(league().recordWin(rookie)).toBeNull()
    expect(current()).toBe(rookie)
    expect(league().beatenRivalIds).toEqual([rookie])
  })

  it('does not let the player pick a locked rival', () => {
    league().pickRival(pro)
    expect(current()).toBe(rookie)
  })

  it('groups rivals by rank without changing their order', () => {
    const groups = groupByRank(getLadder([rookie]))
    expect(groups.flatMap(({ rungs }) => rungs.map(({ opponent }) => opponent.id))).toEqual(ids)
    expect(groups.map(({ rungs }) => rungs.length)).toEqual([3, 3, 3, 3])
    expect(groups.map(({ beatenCount }) => beatenCount)).toEqual([1, 0, 0, 0])
    expect(groups.map(({ isLocked }) => isLocked)).toEqual([false, true, true, true])
  })

  it('keeps wins from before rivals were added, and sends the player to the gaps', () => {
    const oldSave = ['sparks_malone', 'greta_volt']
    expect(getCurrentRival(oldSave, null).id).toBe('dex_rivet')
    expect(getLadder(oldSave).find(({ opponent }) => opponent.id === 'greta_volt')?.state).toBe('beaten')
    const beforeGreta = [...oldSave, 'dex_rivet', 'mags_ferro', 'nico_brandt']
    expect(getPromotion(beforeGreta, 'queenie_sharp')).toMatchObject({ opponent: { id: 'otto_krank' } })
  })

  it('is saved, ignores unknown rivals, and loads saves made before the ladder', () => {
    const values = new Map<string, string>()
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
    }
    const first = startPersistence(storage)
    league().recordWin(rookie)
    first.stop()
    reset()
    startPersistence(storage).stop()
    expect(current()).toBe(club)

    const saved = JSON.parse(values.get(SAVE_KEY) ?? '{}')
    values.set(SAVE_KEY, JSON.stringify({ ...saved, league: { beatenRivalIds: ['ghost', rookie] } }))
    startPersistence(storage).stop()
    expect(league().beatenRivalIds).toEqual([rookie])

    reset()
    values.set(SAVE_KEY, JSON.stringify({ ...saved, league: undefined }))
    startPersistence(storage).stop()
    expect(current()).toBe(rookie)
  })
})
