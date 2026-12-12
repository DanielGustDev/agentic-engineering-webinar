import { isTextAnswerCorrect } from './answers.js';
import { createElement } from './dom.js';

/**
 * Builds the text input form.
 * @param {import('./api.js').TextQuestion} question Text question.
 * @returns {{form: HTMLFormElement, input: HTMLInputElement, hint: HTMLParagraphElement}} Form parts.
 */
function buildTextForm(question) {
	const form = createElement('form', 'text-answer');
	const label = createElement('label', 'text-answer__label', 'Deine Antwort');
	label.htmlFor = 'answer-input';
	const input = createElement('input', 'text-answer__input');
	input.id = 'answer-input';
	Object.assign(input, { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false });
	const button = createElement('button', 'button button--primary', 'Prüfen');
	button.type = 'submit';
	const hint = createElement('p', 'question-hint', `Kleiner Tipp: ${question.hint}`);
	hint.hidden = true;
	hint.setAttribute('aria-live', 'polite');
	form.append(label, input, button, hint);
	return { form, input, hint };
}

/**
 * Evaluates one submission and updates attempts and hint visibility.
 * @param {import('./api.js').TextQuestion} question Text question.
 * @param {{input: HTMLInputElement, hint: HTMLParagraphElement}} parts Form parts.
 * @param {number} attempts Previous wrong attempts.
 * @param {{onSolve: Function, onWrong: Function}} handlers Callbacks.
 * @returns {number} Updated attempt count.
 */
function evaluateText(question, parts, attempts, handlers) {
	if (isTextAnswerCorrect(question, parts.input.value)) {
		handlers.onSolve();
		return attempts;
	}
	const nextAttempts = attempts + 1;
	parts.hint.hidden = nextAttempts < 2;
	handlers.onWrong();
	parts.input.focus();
	return nextAttempts;
}

/**
 * Creates the text-answer view for the question dialog.
 * @param {import('./api.js').TextQuestion} question Text question.
 * @param {{onSolve: Function, onWrong: Function}} handlers Callbacks.
 * @returns {{element: HTMLFormElement, focus: Function}} View.
 */
export function createTextQuestion(question, handlers) {
	const parts = buildTextForm(question);
	let attempts = 0;
	parts.form.addEventListener('submit', (event) => {
		event.preventDefault();
		attempts = evaluateText(question, parts, attempts, handlers);
	});
	return { element: parts.form, focus: () => parts.input.focus() };
}
