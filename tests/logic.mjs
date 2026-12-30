import test from 'node:test'
import assert from 'node:assert/strict'
import { average, compatibility, typing, shuffle, streak, puzzle } from '../lib/logic.ts'
test('matches are symmetric and normalized', () => {
  assert.equal(compatibility(' Ada ', 'SAM'), compatibility('sam', 'ada'))
  assert.equal(compatibility('தமிழ்', 'Sam'), compatibility('Sam', 'தமிழ்'))
})
test('round mean', () => assert.equal(average([125, 200, 240, 150, 300]), 203))
test('typing counts exact spaces and mistakes', () => {
  assert.deepEqual(typing('abc de', 'abcXde', 15), { wpm: 4, accuracy: 83, errors: 1 })
  assert.deepEqual(typing('abc', '', 60), { wpm: 0, accuracy: 0, errors: 0 })
})
test('memory does not duplicate or mutate tiles', () => {
  const cells = [0, 1, 2, 3]
  assert.deepEqual(shuffle(cells).sort(), cells)
})
test('daily duplicate and gap handling', () => {
  assert.equal(streak(12, 3, 12), 3)
  assert.equal(streak(12, 3, 13), 4)
  assert.equal(streak(12, 3, 14), 1)
})
test('daily choices stay distinct and puzzle changes tomorrow', () => {
  for (let i = 20000; i < 20500; i++) {
    const row = puzzle(i)
    assert.equal(new Set(row.slice(1, 4)).size, 3)
    assert.notEqual(row[0], puzzle(i + 1)[0])
  }
})
