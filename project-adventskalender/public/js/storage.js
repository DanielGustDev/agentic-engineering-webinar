import { CONFIG } from './config.js';

/**
 * Reads the raw persisted state. Returns null when nothing usable is stored.
 * @returns {unknown} Parsed state or null.
 */
export function loadState() {
	try {
		const raw = localStorage.getItem(CONFIG.storageKey);
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
}

/**
 * Persists the state. Storage failures are ignored so the game stays playable.
 * @param {unknown} state State to persist.
 * @returns {void}
 */
export function saveState(state) {
	try {
		localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
	} catch {
		/* Private mode or full storage: progress simply will not survive a reload. */
	}
}
