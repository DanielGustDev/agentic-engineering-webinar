import { CONFIG } from './config.js';
import { fetchQuestions } from './api.js';
import { loadState, saveState } from './storage.js';
import {
	countSolved,
	createInitialState,
	getCurrentDay,
	getDoorStatus,
	markSolved,
	normalizeState,
	resetProgress,
	toggleSound,
} from './game-state.js';
import { renderCalendar } from './calendar.js';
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
	progressText: document.querySelector('#progress-text'),
	progressTrack: document.querySelector('#progress-track'),
	progressFill: document.querySelector('#progress-fill'),
	soundToggle: document.querySelector('#sound-toggle'),
	soundIcon: document.querySelector('#sound-icon'),
	reset: document.querySelector('#reset-button'),
	dialog: document.querySelector('#question-dialog'),
	snow: document.querySelector('#snow'),
};

let state = createInitialState(CONFIG.totalDays);
let questionsByDay = new Map();
let isOpening = false;
const dialog = createQuestionDialog(refs.dialog);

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
	const showHint = countSolved(state) === 0;
	return state.order.map((day) => ({
		day,
		status: getDoorStatus(day, state),
		showHint: showHint && day === currentDay,
	}));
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
}

/**
 * Announces the new progress after solving a door.
 * @param {number} day Solved door.
 * @returns {void}
 */
function announceProgress(day) {
	const currentDay = getCurrentDay(state, CONFIG.totalDays);
	const message =
		currentDay === 0
			? 'Alle 24 Türchen sind gelöst! Frohe Weihnachten!'
			: `Türchen ${day} gelöst! Türchen ${currentDay} wartet.`;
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
	refs.reset.focus();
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
		onClose: () => focusDoor(question.day),
	});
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
	setStatus('Der Fortschritt wurde zurückgesetzt. Türchen 1 wartet auf dich.');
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
}

/**
 * Starts the application.
 * @returns {Promise<void>} Resolves when initial loading finished.
 */
async function init() {
	createSnow(refs.snow);
	state = normalizeState(loadState(), CONFIG.totalDays);
	updateSoundButton();
	updateProgress();
	wireControls();
	await loadQuestions();
}

init();
