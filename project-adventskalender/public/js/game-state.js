import { createDoorOrder } from './shuffle.js';

/**
 * @typedef {Object} GameState
 * @property {number[]} solvedDays Days that have been solved.
 * @property {number[]} order Fixed shuffled order of all door numbers.
 * @property {boolean} soundEnabled Whether sound effects are enabled.
 */

/**
 * Keeps only unique, valid day numbers in ascending order.
 * @param {unknown} value Raw solved days.
 * @param {number} totalDays Number of doors.
 * @returns {number[]} Normalized solved days.
 */
function normalizeSolvedDays(value, totalDays) {
	if (!Array.isArray(value)) return [];
	const valid = value.filter((day) => Number.isInteger(day) && day >= 1 && day <= totalDays);
	return [...new Set(valid)].sort((a, b) => a - b);
}

/**
 * Returns a valid door order, generating a new one if the stored order is broken.
 * @param {unknown} value Raw order.
 * @param {number} totalDays Number of doors.
 * @returns {number[]} Valid permutation of all door numbers.
 */
function normalizeOrder(value, totalDays) {
	const expected = Array.from({ length: totalDays }, (_, index) => index + 1);
	if (!Array.isArray(value) || value.length !== totalDays) return createDoorOrder(totalDays);
	const unique = new Set(value);
	const isValid = unique.size === totalDays && expected.every((day) => unique.has(day));
	return isValid ? [...value] : createDoorOrder(totalDays);
}

/**
 * Creates a fresh game state.
 * @param {number} [totalDays=24] Number of doors.
 * @returns {GameState} Initial state.
 */
export function createInitialState(totalDays = 24) {
	return { solvedDays: [], order: createDoorOrder(totalDays), soundEnabled: true };
}

/**
 * Repairs arbitrary persisted data into a usable game state.
 * @param {unknown} raw Persisted value.
 * @param {number} [totalDays=24] Number of doors.
 * @returns {GameState} Normalized state.
 */
export function normalizeState(raw, totalDays = 24) {
	if (!raw || typeof raw !== 'object') return createInitialState(totalDays);
	return {
		solvedDays: normalizeSolvedDays(raw.solvedDays, totalDays),
		order: normalizeOrder(raw.order, totalDays),
		soundEnabled: raw.soundEnabled !== false,
	};
}

/**
 * Returns the next playable day, or 0 when every door is solved.
 * @param {GameState} state Current state.
 * @param {number} [totalDays=24] Number of doors.
 * @returns {number} Current day or 0.
 */
export function getCurrentDay(state, totalDays = 24) {
	for (let day = 1; day <= totalDays; day += 1) {
		if (!state.solvedDays.includes(day)) return day;
	}
	return 0;
}

/**
 * Returns how many doors the real-world date unlocks this year (0–24).
 * Only December unlocks doors; before and after the season nothing new opens.
 * @param {Date} [now=new Date()] Current date.
 * @returns {number} Highest playable day according to the calendar date.
 */
export function getUnlockedDayLimit(now = new Date()) {
	if (now.getMonth() !== 11) return 0;
	return Math.min(now.getDate(), 24);
}

/**
 * Checks whether a day is allowed by the date lock.
 * @param {number} day Door number.
 * @param {{dateLockEnabled?: boolean, now?: Date}} [options] Date lock options.
 * @returns {boolean} True when the door may be played today.
 */
export function isPlayable(day, options = {}) {
	if (!options.dateLockEnabled) return true;
	return day <= getUnlockedDayLimit(options.now);
}

/**
 * Returns the visual status of a door.
 * @param {number} day Door number.
 * @param {GameState} state Current state.
 * @param {{totalDays?: number, dateLockEnabled?: boolean, now?: Date}} [options] Context options.
 * @returns {'solved'|'open'|'locked'} Door status.
 */
export function getDoorStatus(day, state, options = {}) {
	if (state.solvedDays.includes(day)) return 'solved';
	const current = getCurrentDay(state, options.totalDays ?? 24);
	if (day !== current) return 'locked';
	return isPlayable(day, options) ? 'open' : 'locked';
}

/**
 * Marks a door as solved without mutating the previous state.
 * @param {GameState} state Current state.
 * @param {number} day Door to solve.
 * @returns {GameState} Updated state.
 */
export function markSolved(state, day) {
	if (state.solvedDays.includes(day)) return state;
	const solvedDays = [...state.solvedDays, day].sort((a, b) => a - b);
	return { ...state, solvedDays };
}

/**
 * Clears the progress but keeps order and sound settings.
 * @param {GameState} state Current state.
 * @returns {GameState} State without solved doors.
 */
export function resetProgress(state) {
	return { ...state, solvedDays: [] };
}

/**
 * Flips the sound setting.
 * @param {GameState} state Current state.
 * @returns {GameState} State with inverted sound setting.
 */
export function toggleSound(state) {
	return { ...state, soundEnabled: !state.soundEnabled };
}

/**
 * Counts solved doors.
 * @param {GameState} state Current state.
 * @returns {number} Number of solved doors.
 */
export function countSolved(state) {
	return state.solvedDays.length;
}
