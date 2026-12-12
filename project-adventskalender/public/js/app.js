import { CONFIG, isDateLockEnabled } from './config.js';
import { fetchQuestions } from './api.js';
import { loadState, saveState } from './storage.js';
import {
	countSolved,
	createInitialState,
	getCurrentDay,
	getDoorStatus,
	getUnlockedDayLimit,
	isPlayable,
	markSolved,
	normalizeState,
	resetProgress,
	toggleSound,
} from './game-state.js';
import { renderCalendar } from './calendar.js';
import { createFinale } from './finale.js';
import { createQuestionDialog } from './question-dialog.js';
import { playCorrectSound, playDoorSound, playWrongSound } from './sound.js';
import { createSnow } from './snow.js';

/** Cached DOM references. */
const refs = {
	calendar: document.querySelector('#calendar'),
	loading: document.querySelector('#loading'),
	error: document.querySelector('#error-screen'),
	retry: document.querySelector('#retry-button'),
	status: document.querySelector('#status'),
	lockNote: document.querySelector('#lock-note'),
	progressText: document.querySelector('#progress-text'),
	progressTrack: document.querySelector('#progress-track'),
	progressFill: document.querySelector('#progress-fill'),
	soundToggle: document.querySelector('#sound-toggle'),
	soundIcon: document.querySelector('#sound-icon'),
	reset: document.querySelector('#reset-button'),
	finaleButton: document.querySelector('#finale-button'),
	dialog: document.querySelector('#question-dialog'),
	finaleDialog: document.querySelector('#finale-dialog'),
	snow: document.querySelector('#snow'),
};

let state = createInitialState(CONFIG.totalDays);
let questionsByDay = new Map();
let isOpening = false;
let pendingFinale = false;
const dateLockEnabled = isDateLockEnabled();
const dialog = createQuestionDialog(refs.dialog);
const finale = createFinale(refs.finaleDialog, {
	onReplay: handleReplay,
	onClose: focusAfterFinale,
});

/**
 * Writes an announcement into the polite live region.
 * @param {string} message Message for screen readers and visible status line.
 * @returns {void}
 */
function setStatus(message) {
	refs.status.textContent = message;
}

/**
 * Shows the loading state.
 * @returns {void}
 */
function showLoading() {
	refs.error.classList.add('is-hidden');
	refs.calendar.classList.add('is-hidden');
	refs.loading.classList.remove('is-hidden');
}

/**
 * Shows the calendar.
 * @returns {void}
 */
function showCalendar() {
	refs.loading.classList.add('is-hidden');
	refs.error.classList.add('is-hidden');
	refs.calendar.classList.remove('is-hidden');
}

/**
 * Shows the friendly error screen.
 * @returns {void}
 */
function showError() {
	refs.loading.classList.add('is-hidden');
	refs.calendar.classList.add('is-hidden');
	refs.error.classList.remove('is-hidden');
}

/**
 * Builds the door models in the persisted display order.
 * @param {number} currentDay Currently playable day.
 * @returns {import('./calendar.js').DoorModel[]} Door models.
 */
function buildDoorModels(currentDay) {
	const options = getDateOptions();
	const showHint = countSolved(state) === 0 && isPlayable(currentDay, options);
	return state.order.map((day) => ({
		day,
		status: getDoorStatus(day, state, options),
		showHint: showHint && day === currentDay,
	}));
}

/**
 * Returns the date-lock context for the current moment.
 * @returns {{totalDays: number, dateLockEnabled: boolean, now: Date}} Options.
 */
function getDateOptions() {
	return { totalDays: CONFIG.totalDays, dateLockEnabled, now: new Date() };
}

/**
 * Shows or hides the persistent date-lock note.
 * @returns {void}
 */
function updateLockNote() {
	const current = getCurrentDay(state, CONFIG.totalDays);
	const note = buildLockMessage(current);
	refs.lockNote.textContent = note;
	refs.lockNote.classList.toggle('is-hidden', !note);
}

/**
 * Builds the date-lock message for the current state.
 * @param {number} current First unsolved day.
 * @returns {string} Message or empty string.
 */
function buildLockMessage(current) {
	if (!dateLockEnabled || current === 0) return '';
	const limit = getUnlockedDayLimit(new Date());
	if (limit === 0) return 'Der Kalender öffnet am 1. Dezember.';
	if (current > limit) return `Türchen ${current} öffnet am ${current}. Dezember.`;
	return '';
}

/**
 * Updates the progress bar and label.
 * @returns {void}
 */
function updateProgress() {
	const solved = countSolved(state);
	const percent = (solved / CONFIG.totalDays) * 100;
	refs.progressText.textContent = `${solved} / ${CONFIG.totalDays} gelöst`;
	refs.progressTrack.setAttribute('aria-valuenow', String(solved));
	refs.progressFill.style.width = `${percent}%`;
}

/**
 * Reflects the current sound setting in the header button.
 * @returns {void}
 */
function updateSoundButton() {
	refs.soundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
	const label = state.soundEnabled ? 'Sound ausschalten' : 'Sound einschalten';
	refs.soundToggle.setAttribute('aria-label', label);
	refs.soundIcon.textContent = state.soundEnabled ? '🔊' : '🔇';
}

/**
 * Renders the whole board from the current state.
 * @returns {void}
 */
function render() {
	const currentDay = getCurrentDay(state, CONFIG.totalDays);
	renderCalendar(refs.calendar, buildDoorModels(currentDay), handleDoorSelect);
	updateProgress();
	updateSoundButton();
	updateLockNote();
	refs.finaleButton.classList.toggle('is-hidden', countSolved(state) < CONFIG.totalDays);
}

/**
 * Announces the new progress after solving a door.
 * @param {number} day Solved door.
 * @returns {void}
 */
function announceProgress(day) {
	const current = getCurrentDay(state, CONFIG.totalDays);
	if (current === 0) return setStatus('Alle 24 Türchen sind gelöst! Frohe Weihnachten!');
	const limit = dateLockEnabled ? getUnlockedDayLimit(new Date()) : CONFIG.totalDays;
	const message = current > limit ? `Türchen ${day} gelöst!` : `Türchen ${day} gelöst! Türchen ${current} wartet.`;
	setStatus(message);
}

/**
 * Persists progress, re-renders, and announces the result.
 * @param {number} day Solved door.
 * @returns {void}
 */
function solveDoor(day) {
	state = markSolved(state, day);
	saveState(state);
	playCorrectSound(state.soundEnabled);
	pendingFinale = day === CONFIG.totalDays && countSolved(state) === CONFIG.totalDays;
	render();
	announceProgress(day);
}

/**
 * Returns focus to the clicked door, or to the current door if it is now solved.
 * @param {number} day Originally clicked door.
 * @returns {void}
 */
function focusDoor(day) {
	const clicked = refs.calendar.querySelector(`[data-day="${day}"]`);
	if (clicked && !clicked.disabled) return clicked.focus();
	const current = refs.calendar.querySelector('.door--current');
	if (current) return current.focus();
	if (!refs.lockNote.classList.contains('is-hidden')) return refs.lockNote.focus();
	if (!refs.finaleButton.classList.contains('is-hidden')) return refs.finaleButton.focus();
	refs.calendar.focus();
}

/**
 * Opens the dialog for a loaded question.
 * @param {import('./api.js').Question} question Question to show.
 * @returns {void}
 */
function openQuestion(question) {
	dialog.open(question, {
		onCorrect: (solved) => solveDoor(solved.day),
		onWrong: () => playWrongSound(state.soundEnabled),
		onClose: () => handleQuestionClose(question.day),
	});
}

/**
 * Moves focus or opens the finale after the question dialog closes.
 * @param {number} day Door that was open.
 * @returns {void}
 */
function handleQuestionClose(day) {
	if (pendingFinale) {
		pendingFinale = false;
		finale.open();
		return;
	}
	focusDoor(day);
}

/**
 * Resets the game after the finale and starts again at door 1.
 * @returns {void}
 */
function handleReplay() {
	state = resetProgress(state);
	saveState(state);
	render();
	setStatus(`Ein neuer Advent beginnt. ${getStartMessage()}`);
	requestAnimationFrame(() => {
		focusDoor(1);
		scrollCurrentIntoView();
	});
}

/**
 * Returns the reset suffix, respecting the date lock.
 * @returns {string} Message suffix.
 */
function getStartMessage() {
	const lock = buildLockMessage(1);
	return lock || 'Türchen 1 wartet auf dich.';
}

/**
 * Returns focus to the finale button when the finale is closed.
 * @returns {void}
 */
function focusAfterFinale() {
	if (countSolved(state) === CONFIG.totalDays) refs.finaleButton.focus();
}

/**
 * Handles a click on an open door, including the little opening animation.
 * @param {number} day Door number.
 * @returns {void}
 */
function handleDoorSelect(day) {
	if (isOpening) return;
	const question = questionsByDay.get(day);
	if (!question) return setStatus('Diese Aufgabe ist gerade nicht verfügbar.');
	isOpening = true;
	refs.calendar.querySelector(`[data-day="${day}"]`)?.classList.add('is-opening');
	playDoorSound(state.soundEnabled);
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	setTimeout(() => {
		isOpening = false;
		openQuestion(question);
	}, reducedMotion ? 0 : 170);
}

/**
 * Toggles sound and persists the setting.
 * @returns {void}
 */
function handleSoundToggle() {
	state = toggleSound(state);
	saveState(state);
	updateSoundButton();
	playDoorSound(state.soundEnabled);
}

/**
 * Resets progress after confirmation, keeping order and sound settings.
 * @returns {void}
 */
function handleReset() {
	if (countSolved(state) === 0) return setStatus('Es gibt noch nichts zurückzusetzen.');
	const confirmed = window.confirm('Möchtest du wirklich deinen Fortschritt zurücksetzen?');
	if (!confirmed) return;
	state = resetProgress(state);
	saveState(state);
	render();
	setStatus(`Der Fortschritt wurde zurückgesetzt. ${getStartMessage()}`);
	requestAnimationFrame(() => {
		focusDoor(1);
		scrollCurrentIntoView();
	});
}

/**
 * Scrolls the current door into view when the shuffled grid puts it off-screen.
 * @returns {void}
 */
function scrollCurrentIntoView() {
	const door = refs.calendar.querySelector('.door--current');
	if (!door) return;
	const rect = door.getBoundingClientRect();
	if (rect.top >= 0 && rect.bottom <= window.innerHeight) return;
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	door.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
}

/**
 * Loads questions and renders the calendar, or shows the error screen.
 * @returns {Promise<void>} Resolves when loading finished.
 */
async function loadQuestions() {
	showLoading();
	try {
		const questions = await fetchQuestions();
		questionsByDay = new Map(questions.map((question) => [question.day, question]));
		showCalendar();
		render();
		scrollCurrentIntoView();
	} catch (error) {
		console.error('Could not load questions:', error);
		showError();
	}
}

/**
 * Wires the static controls.
 * @returns {void}
 */
function wireControls() {
	refs.soundToggle.addEventListener('click', handleSoundToggle);
	refs.reset.addEventListener('click', handleReset);
	refs.retry.addEventListener('click', loadQuestions);
	refs.finaleButton.addEventListener('click', () => finale.open());
}

/**
 * Starts the application.
 * @returns {Promise<void>} Resolves when initial loading finished.
 */
async function init() {
	createSnow(refs.snow);
	state = normalizeState(loadState(), CONFIG.totalDays);
	saveState(state);
	updateSoundButton();
	updateProgress();
	wireControls();
	await loadQuestions();
}

init();
