import test from 'node:test';
import assert from 'node:assert/strict';
import { createDoorOrder, shuffle } from '../public/js/shuffle.js';

test('createDoorOrder returns every door exactly once', () => {
	const order = createDoorOrder(24);
	const expected = Array.from({ length: 24 }, (_, index) => index + 1);
	assert.equal(order.length, 24);
	assert.deepEqual([...order].sort((a, b) => a - b), expected);
});

test('shuffle does not mutate the input array', () => {
	const input = [1, 2, 3, 4, 5];
	shuffle(input);
	assert.deepEqual(input, [1, 2, 3, 4, 5]);
});
