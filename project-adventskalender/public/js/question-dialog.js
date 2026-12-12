import { lockScroll, unlockScroll } from './scroll-lock.js';
import { createSpeedclickQuestion } from './speedclick-question.js';
import { createTextQuestion } from './text-question.js';

/** @type {{dialog: HTMLDialogElement, refs: Object, current: Object|null}|null} */
let controller = null;

/**
 * Collects the dialog's element references.
 * @param {HTMLDialogElement} dialog Dialog element.
 * @returns {Object} Element references.
 */
function collectRefs(dialog) {
	return {
		eyebrow: dialog.querySelector('#dialog-eyebrow'),
		title: dialog.querySelector('#dialog-title'),
		body: dialog.querySelector('#dialog-body'),
		feedback: dialog.querySelector('#dialog-feedback'),
		close: dialog.querySelector('#dialog-close'),
	};
}

/**
 * Shows a feedback message in the dialog.
 * @param {string} message Message text.
 * @param {'success'|'error'} variant Visual variant.
 * @returns {void}
 */
function showFeedback(message, variant) {
	controller.refs.feedback.textContent = message;
	controller.refs.feedback.className = `dialog__feedback dialog__feedback--${variant}`;
}

/**
 * Creates the A/B/C/D badge for an option.
 * @param {number} index Option index.
 * @returns {HTMLSpanElement} Badge element.
 */
function createKeyBadge(index) {
	const badge = document.createElement('span');
	badge.className = 'option__key';
	badge.setAttribute('aria-hidden', 'true');
	badge.textContent = String.fromCharCode(65 + index);
	return badge;
}

/**
 * Creates one answer option button.
 * @param {string} text Option text.
 * @param {number} index Option index.
 * @returns {HTMLButtonElement} Option button.
 */
function createOption(text, index) {
	const button = document.createElement('button');
	button.type = 'button';
	button.className = 'option';
	const label = document.createElement('span');
	label.className = 'option__text';
	label.textContent = text;
	button.append(createKeyBadge(index), label);
	button.addEventListener('click', () => handleAnswer(index));
	return button;
}

/**
 * Returns the option index reached by a navigation key.
 * @param {string} key Pressed key.
 * @param {number} current Current index.
 * @param {number} total Number of options.
 * @returns {number} Next index.
 */
function getNextIndex(key, current, total) {
	if (key === 'Home') return 0;
	if (key === 'End') return total - 1;
	if (key === 'ArrowDown' || key === 'ArrowRight') return (current + 1) % total;
	return (current - 1 + total) % total;
}

/**
 * Moves focus between answer options with the arrow, Home and End keys.
 * @param {KeyboardEvent} event Key event.
 * @param {HTMLDivElement} list Options container.
 * @returns {void}
 */
function handleOptionKeydown(event, list) {
	const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
	if (!keys.includes(event.key)) return;
	const options = [...list.querySelectorAll('.option')];
	const current = options.indexOf(document.activeElement);
	if (current === -1) return;
	event.preventDefault();
	options[getNextIndex(event.key, current, options.length)]?.focus();
}

/**
 * Renders the multiple-choice options.
 * @param {import('./api.js').McQuestion} question Question to render.
 * @returns {void}
 */
function renderOptions(question) {
	const list = document.createElement('div');
	list.className = 'options';
	list.setAttribute('role', 'group');
	list.setAttribute('aria-label', 'Antwortmöglichkeiten');
	list.addEventListener('keydown', (event) => handleOptionKeydown(event, list));
	question.options.forEach((option, index) => list.append(createOption(option, index)));
	controller.refs.body.replaceChildren(list);
}

/**
 * Renders the free-text view.
 * @param {import('./api.js').TextQuestion} question Question to render.
 * @returns {void}
 */
function renderText(question) {
	const view = createTextQuestion(question, currentHandlers());
	controller.refs.body.append(view.element);
	requestAnimationFrame(view.focus);
}

/**
 * Renders the speedclick view.
 * @param {import('./api.js').SpeedclickQuestion} question Question to render.
 * @returns {void}
 */
function renderSpeedclick(question) {
	const view = createSpeedclickQuestion(question, currentHandlers());
	controller.current.cleanup = view.cleanup;
	controller.refs.body.append(view.element);
	requestAnimationFrame(view.focus);
}

/**
 * Renders the view that belongs to the question type.
 * @param {import('./api.js').Question} question Question to render.
 * @returns {void}
 */
function renderQuestion(question) {
	stopCurrentActivity();
	controller.refs.body.replaceChildren();
	if (question.type === 'mc') renderOptions(question);
	if (question.type === 'text') renderText(question);
	if (question.type === 'speedclick') renderSpeedclick(question);
}

/**
 * Returns the callbacks passed to type-specific views.
 * @returns {{onSolve: Function, onWrong: Function, onRetry: Function}} Callbacks.
 */
function currentHandlers() {
	return { onSolve: handleCorrect, onWrong: handleWrong, onRetry: handleRetry };
}

/**
 * Stops the cleanup of the active view, if any.
 * @returns {void}
 */
function stopCurrentActivity() {
	controller.current?.cleanup?.();
	if (controller.current) controller.current.cleanup = null;
}

/**
 * Disables all buttons after a correct answer.
 * @returns {void}
 */
function disableOptions() {
	controller.refs.body.querySelectorAll('button').forEach((button) => {
		button.disabled = true;
	});
}

/**
 * Shakes the dialog body to signal a wrong answer.
 * @returns {void}
 */
function shakeBody() {
	const { body } = controller.refs;
	body.classList.remove('is-shaking');
	requestAnimationFrame(() => body.classList.add('is-shaking'));
	setTimeout(() => body.classList.remove('is-shaking'), 500);
}

/**
 * Creates the "Weiter" button for the reward view.
 * @returns {HTMLButtonElement} Continue button.
 */
function createRewardButton() {
	const button = document.createElement('button');
	button.type = 'button';
	button.className = 'button button--primary';
	button.textContent = 'Weiter';
	button.addEventListener('click', () => controller.dialog.close());
	return button;
}

/**
 * Builds the reward view.
 * @param {import('./api.js').Question} question Solved question.
 * @returns {HTMLDivElement} Reward container.
 */
function createRewardView(question) {
	const reward = document.createElement('div');
	reward.className = 'reward';
	const text = document.createElement('p');
	text.className = 'reward__text';
	text.textContent = question.reward;
	reward.append(text, createRewardButton());
	return reward;
}

/**
 * Shows the reward view inside the dialog.
 * @param {import('./api.js').Question} question Solved question.
 * @returns {void}
 */
function showReward(question) {
	const { title, body } = controller.refs;
	const reward = createRewardView(question);
	title.textContent = 'Türchen geschafft!';
	body.replaceChildren(reward);
	body.querySelector('.button')?.focus();
}

/**
 * Handles a correct answer.
 * @returns {void}
 */
function handleCorrect() {
	const { question, handlers } = controller.current;
	stopCurrentActivity();
	disableOptions();
	showFeedback('Richtig!', 'success');
	handlers.onCorrect?.(question);
	showReward(question);
}

/**
 * Handles a wrong answer: friendly message, no progress lost.
 * @returns {void}
 */
function handleWrong() {
	showFeedback('Das war leider nicht richtig. Probier es noch einmal!', 'error');
	shakeBody();
	controller.current.handlers.onWrong?.();
}

/**
 * Evaluates a multiple-choice answer click.
 * @param {number} index Clicked option index.
 * @returns {void}
 */
function handleAnswer(index) {
	if (!controller.current) return;
	const isCorrect = index === controller.current.question.correctIndex;
	if (isCorrect) handleCorrect();
	else handleWrong();
}

/**
 * Focuses the first meaningful control of the current view.
 * @returns {void}
 */
function focusFirstControl() {
	const target = controller.refs.body.querySelector('input, .option, .speedclick__target, .button');
	target?.focus();
}

/**
 * Restarts a speedclick game after a timeout.
 * @returns {void}
 */
function handleRetry() {
	const { question } = controller.current;
	controller.refs.feedback.textContent = '';
	controller.refs.feedback.className = 'dialog__feedback';
	renderQuestion(question);
	focusFirstControl();
}

/**
 * Opens the dialog for a question.
 * @param {import('./api.js').Question} question Question to show.
 * @param {{onCorrect?: Function, onWrong?: Function, onClose?: Function}} handlers Callbacks.
 * @returns {void}
 */
function openDialog(question, handlers) {
	const { refs } = controller;
	controller.current = { question, handlers, cleanup: null };
	refs.eyebrow.textContent = `Türchen ${question.day}`;
	refs.title.textContent = question.question;
	refs.feedback.textContent = '';
	refs.feedback.className = 'dialog__feedback';
	renderQuestion(question);
	controller.dialog.showModal();
	focusFirstControl();
	lockScroll();
}

/**
 * Resets the dialog after it closes and forwards the close event.
 * @returns {void}
 */
function handleClose() {
	stopCurrentActivity();
	unlockScroll();
	const handlers = controller.current?.handlers;
	controller.current = null;
	controller.refs.body.replaceChildren();
	controller.refs.feedback.textContent = '';
	handlers?.onClose?.();
}

/**
 * Wires the static dialog events.
 * @param {HTMLDialogElement} dialog Dialog element.
 * @returns {void}
 */
function wireEvents(dialog) {
	controller.refs.close.addEventListener('click', () => dialog.close());
	dialog.addEventListener('click', (event) => {
		if (event.target === dialog) dialog.close();
	});
	dialog.addEventListener('close', handleClose);
}

/**
 * Creates the question dialog controller.
 * @param {HTMLDialogElement} dialog Dialog element.
 * @returns {{open: (question: import('./api.js').Question, handlers: Object) => void, close: () => void}} Controller.
 */
export function createQuestionDialog(dialog) {
	const refs = collectRefs(dialog);
	controller = { dialog, refs, current: null };
	wireEvents(dialog);
	return {
		open: (question, handlers) => openDialog(question, handlers),
		close: () => dialog.close(),
	};
}
