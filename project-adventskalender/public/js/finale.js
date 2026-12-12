import { lockScroll, unlockScroll } from './scroll-lock.js';
import { createSnow } from './snow.js';

/** @type {{dialog: HTMLDialogElement, refs: Object, timers: number[], handlers: Object}|null} */
let state = null;

/**
 * Collects the finale element references.
 * @param {HTMLDialogElement} dialog Finale dialog.
 * @returns {Object} Element references.
 */
function collectRefs(dialog) {
	return {
		scene: dialog.querySelector('.finale__scene'),
		snow: dialog.querySelector('#finale-snow'),
		ornaments: [...dialog.querySelectorAll('.finale__ornament')],
		close: dialog.querySelector('#finale-close'),
		view: dialog.querySelector('#finale-view'),
		replay: dialog.querySelector('#finale-replay'),
	};
}

/**
 * Clears all pending ornament timers.
 * @returns {void}
 */
function clearTimers() {
	state.timers.forEach((timer) => clearTimeout(timer));
	state.timers = [];
}

/**
 * Resets the scene for a fresh run.
 * @returns {void}
 */
function resetScene() {
	clearTimers();
	state.refs.ornaments.forEach((ornament) => ornament.classList.remove('is-lit'));
	state.refs.scene.classList.remove('is-complete');
	createSnow(state.refs.snow);
}

/**
 * Lights the ornaments one after another, then reveals the message.
 * @returns {void}
 */
function scheduleOrnaments() {
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (reduced) {
		state.refs.ornaments.forEach((ornament) => ornament.classList.add('is-lit'));
		state.refs.scene.classList.add('is-complete');
		return;
	}
	state.refs.ornaments.forEach((ornament, index) => {
		state.timers.push(setTimeout(() => ornament.classList.add('is-lit'), 500 + index * 320));
	});
	const completeDelay = 500 + state.refs.ornaments.length * 320;
	state.timers.push(setTimeout(() => state.refs.scene.classList.add('is-complete'), completeDelay));
}

/**
 * Opens the finale and starts the sequence.
 * @returns {void}
 */
function openFinale() {
	resetScene();
	state.dialog.showModal();
	scheduleOrnaments();
	state.refs.close.focus();
	lockScroll();
}

/**
 * Wires the finale controls.
 * @returns {void}
 */
function wireEvents() {
	const { dialog, refs, handlers } = state;
	refs.close.addEventListener('click', () => dialog.close());
	refs.view.addEventListener('click', () => dialog.close());
	refs.replay.addEventListener('click', () => {
		dialog.close();
		handlers.onReplay();
	});
	dialog.addEventListener('close', () => {
		clearTimers();
		unlockScroll();
		handlers.onClose?.();
	});
}

/**
 * Creates the finale controller.
 * @param {HTMLDialogElement} dialog Finale dialog.
 * @param {{onReplay: Function, onClose?: Function}} handlers Callbacks.
 * @returns {{open: Function}} Controller.
 */
export function createFinale(dialog, handlers) {
	state = { dialog, refs: collectRefs(dialog), timers: [], handlers };
	wireEvents();
	return { open: openFinale };
}
