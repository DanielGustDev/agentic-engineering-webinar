import test from 'node:test';
import assert from 'node:assert/strict';
import {
	createInitialState,
	getDoorStatus,
	getUnlockedDayLimit,
	isPlayable,
	markSolved,
} from '../public/js/game-state.js';

/**
 * Solves all doors from 1 through the given day.
 * @param {number} days Last solved day.
 * @returns {import('../public/js/game-state.js').GameState} Solved state.
 */
function solveThrough(days) {
	let state = createInitialState(24);
	for (let day = 1; day <= days; day += 1) state = markSolved(state, day);
	return state;
}

test('date limit follows the December calendar', () => {
	assert.equal(getUnlockedDayLimit(new Date(2026, 10, 30)), 0);
	assert.equal(getUnlockedDayLimit(new Date(2026, 11, 1)), 1);
	assert.equal(getUnlockedDayLimit(new Date(2026, 11, 12)), 12);
	assert.equal(getUnlockedDayLimit(new Date(2026, 11, 24)), 24);
	assert.equal(getUnlockedDayLimit(new Date(2026, 11, 31)), 24);
	assert.equal(getUnlockedDayLimit(new Date(2027, 0, 3)), 0);
});

test('date lock blocks the next door in the future', () => {
	const options = { dateLockEnabled: true, now: new Date(2026, 11, 5) };
	const state = solveThrough(5);
	assert.equal(getDoorStatus(5, state, options), 'solved');
	assert.equal(getDoorStatus(6, state, options), 'locked');
});

test('catch-up leaves the next missed door playable', () => {
	const options = { dateLockEnabled: true, now: new Date(2026, 11, 5) };
	const state = solveThrough(2);
	assert.equal(getDoorStatus(3, state, options), 'open');
	assert.equal(getDoorStatus(4, state, options), 'locked');
	assert.equal(getDoorStatus(6, state, options), 'locked');
});

test('date lock disabled always opens the next door', () => {
	const options = { dateLockEnabled: false, now: new Date(2026, 10, 30) };
	const state = solveThrough(10);
	assert.equal(getDoorStatus(11, state, options), 'open');
});

test('isPlayable respects the date limit', () => {
	const now = new Date(2026, 11, 12);
	assert.equal(isPlayable(12, { dateLockEnabled: true, now }), true);
	assert.equal(isPlayable(13, { dateLockEnabled: true, now }), false);
	assert.equal(isPlayable(13, { dateLockEnabled: false, now }), true);
});
