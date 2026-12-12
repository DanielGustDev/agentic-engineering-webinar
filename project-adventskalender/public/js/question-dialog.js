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
 * Renders the multiple-choice options.
 * @param {import('./api.js').Question} question Question to render.
 * @returns {void}
 */
function renderOptions(question) {
	const list = document.createElement('div');
	list.className = 'options';
	question.options.forEach((option, index) => list.append(createOption(option, index)));
	controller.refs.body.replaceChildren(list);
}

/**
 * Disables all answer buttons after a correct answer.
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
	controller.current.attempts += 1;
	showFeedback('Das war leider nicht richtig. Probier es noch einmal!', 'error');
	shakeBody();
	controller.current.handlers.onWrong?.();
}

/**
 * Evaluates an answer click.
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
 * Opens the dialog for a question.
 * @param {import('./api.js').Question} question Question to show.
 * @param {{onCorrect?: Function, onWrong?: Function, onClose?: Function}} handlers Callbacks.
 * @returns {void}
 */
function openDialog(question, handlers) {
	const { refs } = controller;
	controller.current = { question, handlers, attempts: 0 };
	refs.eyebrow.textContent = `Türchen ${question.day}`;
	refs.title.textContent = question.question;
	refs.feedback.textContent = '';
	refs.feedback.className = 'dialog__feedback';
	renderOptions(question);
	controller.dialog.showModal();
	controller.refs.body.querySelector('.option')?.focus();
}

/**
 * Resets the dialog after it closes and forwards the close event.
 * @returns {void}
 */
function handleClose() {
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
