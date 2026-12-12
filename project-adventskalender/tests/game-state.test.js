import test from 'node:test';
import assert from 'node:assert/strict';
import {
	countSolved,
	createInitialState,
	getCurrentDay,
	getDoorStatus,
	markSolved,
	normalizeState,
	resetProgress,
} from '../public/js/game-state.js';

test('initial state opens the first door only', () => {
	const state = createInitialState(24);
	assert.equal(getCurrentDay(state), 1);
	assert.equal(getDoorStatus(1, state), 'open');
	assert.equal(getDoorStatus(2, state), 'locked');
	assert.equal(countSolved(state), 0);
});

test('solving advances the playable door', () => {
	let state = createInitialState(24);
	state = markSolved(state, 1);
	assert.equal(countSolved(state), 1);
	assert.equal(getDoorStatus(1, state), 'solved');
	assert.equal(getDoorStatus(2, state), 'open');
	assert.equal(getDoorStatus(3, state), 'locked');
});

test('a fully solved calendar has no current door', () => {
	let state = createInitialState(24);
	for (let day = 1; day <= 24; day += 1) state = markSolved(state, day);
	assert.equal(getCurrentDay(state), 0);
	assert.equal(countSolved(state), 24);
});

test('reset clears progress but keeps order and sound', () => {
	let state = createInitialState(24);
	state = markSolved(state, 1);
	state = { ...state, soundEnabled: false };
	const order = state.order;
	state = resetProgress(state);
	assert.equal(countSolved(state), 0);
	assert.deepEqual(state.order, order);
	assert.equal(state.soundEnabled, false);
});

test('normalizeState repairs broken persisted data', () => {
	const state = normalizeState({ solvedDays: [1, 1, 99], order: [1, 2], soundEnabled: 'no' }, 24);
	assert.deepEqual(state.solvedDays, [1]);
	assert.equal(state.order.length, 24);
	assert.equal(new Set(state.order).size, 24);
	assert.equal(state.soundEnabled, true);
});
