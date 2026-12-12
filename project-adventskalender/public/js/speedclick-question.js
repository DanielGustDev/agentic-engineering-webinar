import { CONFIG } from './config.js';
import { createElement } from './dom.js';
import { shuffle } from './shuffle.js';

/** Number of cells in the collect board. */
const COLLECT_CELLS = CONFIG.collectBoardCells;

/**
 * Builds the strip that shows the required order.
 * @param {string[]} sequence Emoji sequence.
 * @returns {HTMLDivElement} Sequence element.
 */
function buildSequence(sequence) {
	const row = createElement('div', 'speedclick__sequence');
	sequence.forEach((emoji) => row.append(createElement('span', 'speedclick__sequence-item', emoji)));
	row.setAttribute('role', 'group');
	row.setAttribute('aria-label', `Reihenfolge: ${sequence.join(', ')}`);
	return row;
}

/**
 * Builds the speedclick view skeleton.
 * @param {import('./api.js').SpeedclickQuestion} question Question.
 * @returns {{element: HTMLDivElement, timer: HTMLParagraphElement, status: HTMLParagraphElement, board: HTMLDivElement}} View.
 */
function buildView(question) {
	const element = createElement('div', 'speedclick');
	const timer = createElement('p', 'speedclick__timer', `Zeit: ${question.timeLimitSeconds} s`);
	const status = createElement('p', 'speedclick__status');
	status.setAttribute('aria-live', 'polite');
	const board = createElement('div', 'speedclick__board');
	element.append(timer, status);
	if (question.mode === 'order') element.append(buildSequence(question.sequence));
	element.append(board);
	return { element, timer, status, board };
}

/**
 * Updates the collect progress line.
 * @param {Object} context Shared speedclick context.
 * @returns {void}
 */
function updateCollectStatus(context) {
	const { collected } = context.state;
	context.view.status.textContent = `${collected} von ${context.question.targetCount} gefangen`;
}

/**
 * Updates the order progress line.
 * @param {Object} context Shared speedclick context.
 * @returns {void}
 */
function updateOrderStatus(context) {
	const { progress } = context.state;
	context.view.status.textContent = `${progress} von ${context.question.sequence.length} richtig`;
}

/**
 * Handles a caught snowflake.
 * @param {HTMLButtonElement} button Snowflake button.
 * @param {Object} context Shared speedclick context.
 * @returns {void}
 */
function collectTarget(button, context) {
	button.disabled = true;
	button.classList.add('is-caught');
	context.state.collected += 1;
	updateCollectStatus(context);
	if (context.state.collected < context.question.targetCount) return;
	context.stop();
	context.handlers.onSolve();
}

/**
 * Creates one collect board cell.
 * @param {number} index Cell index.
 * @param {boolean} filled Whether the cell contains a snowflake.
 * @param {Object} context Shared speedclick context.
 * @returns {HTMLDivElement} Cell element.
 */
function createCollectCell(index, filled, context) {
	const cell = createElement('div', 'speedclick__cell');
	if (!filled) return cell;
	const emoji = context.question.itemEmoji ?? '❄️';
	const name = emoji === '❄️' ? 'Schneeflocke' : 'Sammelobjekt';
	const button = createElement('button', 'speedclick__target', emoji);
	button.type = 'button';
	button.setAttribute('aria-label', `${name} ${index + 1}`);
	button.addEventListener('click', () => collectTarget(button, context));
	cell.append(button);
	return cell;
}

/**
 * Builds the collect board with a random mix of filled and empty cells.
 * @param {Object} context Shared speedclick context.
 * @returns {void}
 */
function buildCollectBoard(context) {
	const cells = shuffle(Array.from({ length: COLLECT_CELLS }, (_, index) => index));
	const filled = new Set(cells.slice(0, context.question.targetCount));
	for (let index = 0; index < COLLECT_CELLS; index += 1) {
		context.view.board.append(createCollectCell(index, filled.has(index), context));
	}
	updateCollectStatus(context);
}

/**
 * Resets the order after a wrong symbol.
 * @param {Object} context Shared speedclick context.
 * @returns {void}
 */
function wrongOrder(context) {
	context.state.progress = 0;
	context.state.buttons.forEach((button) => {
		button.disabled = false;
		button.classList.remove('is-done');
	});
	context.view.status.textContent = 'Falsche Reihenfolge – nochmal von vorn.';
	context.handlers.onWrong();
}

/**
 * Handles a click on an order symbol.
 * @param {HTMLButtonElement} button Clicked button.
 * @param {string} emoji Clicked symbol.
 * @param {Object} context Shared speedclick context.
 * @returns {void}
 */
function selectOrderTarget(button, emoji, context) {
	if (emoji !== context.question.sequence[context.state.progress]) return wrongOrder(context);
	button.classList.add('is-done');
	button.disabled = true;
	context.state.progress += 1;
	updateOrderStatus(context);
	if (context.state.progress < context.question.sequence.length) return;
	context.stop();
	context.handlers.onSolve();
}

/**
 * Creates one order symbol button.
 * @param {string} emoji Symbol.
 * @param {Object} context Shared speedclick context.
 * @returns {HTMLButtonElement} Symbol button.
 */
function createOrderTarget(emoji, context) {
	const button = createElement('button', 'speedclick__target speedclick__target--symbol', emoji);
	button.type = 'button';
	button.setAttribute('aria-label', `Symbol ${emoji}`);
	button.addEventListener('click', () => selectOrderTarget(button, emoji, context));
	context.state.buttons.push(button);
	return button;
}

/**
 * Builds the shuffled order board.
 * @param {Object} context Shared speedclick context.
 * @returns {void}
 */
function buildOrderBoard(context) {
	shuffle(context.question.sequence).forEach((emoji) => {
		context.view.board.append(createOrderTarget(emoji, context));
	});
	updateOrderStatus(context);
}

/**
 * Advances the countdown by one second and fires the timeout.
 * @param {{interval: number|null, remaining: number, stopped: boolean}} state Timer state.
 * @param {{timer: HTMLParagraphElement}} view View with timer element.
 * @param {Function} onTimeout Timeout callback.
 * @returns {void}
 */
function tickTimer(state, view, onTimeout) {
	state.remaining -= 1;
	view.timer.textContent = `Zeit: ${state.remaining} s`;
	if (state.remaining > 0) return;
	state.stopped = true;
	clearInterval(state.interval);
	onTimeout();
}

/**
 * Stops a running timer.
 * @param {Object} state Timer state.
 * @returns {void}
 */
function stopTimer(state) {
	if (state.stopped) return;
	state.stopped = true;
	clearInterval(state.interval);
}

/**
 * Starts the countdown; calls onTimeout once when it reaches zero.
 * @param {number} seconds Time limit.
 * @param {Object} view View with timer element.
 * @param {Function} onTimeout Timeout callback.
 * @returns {{stop: Function}} Timer controls.
 */
function startTimer(seconds, view, onTimeout) {
	const state = { interval: null, remaining: seconds, stopped: false };
	state.interval = setInterval(() => tickTimer(state, view, onTimeout), 1000);
	return { stop: () => stopTimer(state) };
}

/**
 * Disables the board and offers a retry after a timeout.
 * @param {Object} view Speedclick view.
 * @param {Object} handlers Callbacks.
 * @returns {void}
 */
function showTimeout(view, handlers) {
	view.timer.textContent = 'Zeit abgelaufen!';
	view.status.textContent = 'Zeit abgelaufen – versuch es nochmal.';
	view.board.querySelectorAll('button').forEach((button) => {
		button.disabled = true;
	});
	const retry = createElement('button', 'button button--primary speedclick__retry', 'Nochmal versuchen');
	retry.type = 'button';
	retry.addEventListener('click', () => handlers.onRetry?.());
	view.element.append(retry);
	retry.focus();
}

/**
 * Creates the speedclick view for the question dialog.
 * @param {import('./api.js').SpeedclickQuestion} question Speedclick question.
 * @param {{onSolve: Function, onWrong: Function, onRetry: Function}} handlers Callbacks.
 * @returns {{element: HTMLDivElement, cleanup: Function, focus: Function}} View.
 */
export function createSpeedclickQuestion(question, handlers) {
	const view = buildView(question);
	const state = { collected: 0, progress: 0, buttons: [] };
	const timer = startTimer(question.timeLimitSeconds, view, () => showTimeout(view, handlers));
	const context = { view, question, state, handlers, stop: timer.stop };
	if (question.mode === 'collect') buildCollectBoard(context);
	else buildOrderBoard(context);
	return {
		element: view.element,
		cleanup: timer.stop,
		focus: () => view.board.querySelector('button')?.focus(),
	};
}
