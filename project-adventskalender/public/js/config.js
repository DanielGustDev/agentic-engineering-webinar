/**
 * Global configuration for Grummels Adventskalender.
 * @type {Readonly<{storageKey: string, totalDays: number, questionsUrl: string, DATE_LOCK_ENABLED: boolean, collectBoardCells: number}>}
 */
export const CONFIG = Object.freeze({
	storageKey: 'adventskalender.v1',
	totalDays: 24,
	questionsUrl: '/questions',
	DATE_LOCK_ENABLED: false,
	collectBoardCells: 12,
});

/**
 * Resolves the date lock from config plus an optional `?datelock=1` / `?datelock=0` override.
 * @param {string} [search=window.location.search] Query string.
 * @returns {boolean} Whether date locking is active.
 */
export function isDateLockEnabled(search = window.location.search) {
	const value = new URLSearchParams(search).get('datelock');
	if (value === '1') return true;
	if (value === '0') return false;
	return CONFIG.DATE_LOCK_ENABLED;
}
