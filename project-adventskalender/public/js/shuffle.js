/**
 * Returns a cryptographically random integer between 0 (inclusive) and max (exclusive).
 * @param {number} max Upper bound, exclusive.
 * @returns {number} Random integer.
 */
function randomInt(max) {
	const buffer = new Uint32Array(1);
	const limit = Math.floor(0x100000000 / max) * max;
	let value = limit;
	while (value >= limit) {
		crypto.getRandomValues(buffer);
		value = buffer[0];
	}
	return value % max;
}

/**
 * Creates a Fisher-Yates shuffled copy of the given array.
 * @template T
 * @param {T[]} items Items to shuffle.
 * @returns {T[]} A new, shuffled array.
 */
export function shuffle(items) {
	const result = [...items];
	for (let index = result.length - 1; index > 0; index -= 1) {
		const target = randomInt(index + 1);
		[result[index], result[target]] = [result[target], result[index]];
	}
	return result;
}

/**
 * Creates a shuffled order of all door numbers from 1 to totalDays.
 * @param {number} [totalDays=24] Number of doors.
 * @returns {number[]} Shuffled door numbers.
 */
export function createDoorOrder(totalDays = 24) {
	const days = Array.from({ length: totalDays }, (_, index) => index + 1);
	return shuffle(days);
}
