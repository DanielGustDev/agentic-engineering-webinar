import { CONFIG } from './config.js';

/**
 * @typedef {Object} BaseQuestion
 * @property {number} day Door number (1–24).
 * @property {'mc'|'text'|'speedclick'} type Question type.
 * @property {string} question Question text.
 * @property {string} reward Reward shown after solving.
 */

/**
 * @typedef {BaseQuestion & {type: 'mc', options: string[], correctIndex: number}} McQuestion
 */

/**
 * @typedef {BaseQuestion & {type: 'text', acceptedAnswers: string[], hint: string}} TextQuestion
 */

/**
 * @typedef {BaseQuestion & {type: 'speedclick', mode: 'collect'|'order', timeLimitSeconds: number, targetCount?: number, sequence?: string[], itemEmoji?: string}} SpeedclickQuestion
 */

/**
 * @typedef {McQuestion|TextQuestion|SpeedclickQuestion} Question
 */

/**
 * Checks the option-related fields of a multiple-choice question.
 * @param {McQuestion} question Question to validate.
 * @returns {boolean} True when options and correctIndex are valid.
 */
function hasValidOptions(question) {
	if (!Array.isArray(question.options)) return false;
	const optionsValid =
		question.options.length >= 2 &&
		question.options.every((option) => typeof option === 'string');
	const indexValid =
		Number.isInteger(question.correctIndex) &&
		question.correctIndex >= 0 &&
		question.correctIndex < question.options.length;
	return optionsValid && indexValid;
}

/**
 * Checks the fields of a free-text question.
 * @param {TextQuestion} question Question to validate.
 * @returns {boolean} True when answers and hint are valid.
 */
function hasValidText(question) {
	const answersValid =
		Array.isArray(question.acceptedAnswers) &&
		question.acceptedAnswers.length >= 1 &&
		question.acceptedAnswers.every((answer) => typeof answer === 'string');
	return answersValid && typeof question.hint === 'string';
}

/**
 * Checks the fields of a speedclick question.
 * @param {SpeedclickQuestion} question Question to validate.
 * @returns {boolean} True when mode, timer and targets are valid.
 */
function hasValidSpeedclick(question) {
	const timerValid = Number.isInteger(question.timeLimitSeconds) && question.timeLimitSeconds > 0;
	if (question.mode === 'collect') {
		const targetValid =
			Number.isInteger(question.targetCount) &&
			question.targetCount > 0 &&
			question.targetCount <= CONFIG.collectBoardCells;
		return timerValid && targetValid;
	}
	if (question.mode === 'order') {
		return timerValid && Array.isArray(question.sequence) && question.sequence.length >= 2;
	}
	return false;
}

/**
 * Dispatches validation to the type-specific checker.
 * @param {Question} question Question to validate.
 * @returns {boolean} True when the type-specific fields are valid.
 */
function hasValidType(question) {
	if (question.type === 'mc') return hasValidOptions(question);
	if (question.type === 'text') return hasValidText(question);
	if (question.type === 'speedclick') return hasValidSpeedclick(question);
	return false;
}

/**
 * Validates a single question object without throwing.
 * @param {unknown} question Candidate question.
 * @returns {boolean} True when the question is complete and valid.
 */
export function isValidQuestion(question) {
	const baseValid =
		Boolean(question) &&
		Number.isInteger(question.day) &&
		question.day >= 1 &&
		question.day <= CONFIG.totalDays &&
		typeof question.type === 'string' &&
		typeof question.question === 'string' &&
		typeof question.reward === 'string';
	return baseValid && hasValidType(question);
}

/**
 * Validates the full question set: exactly one valid question per day.
 * @param {unknown} questions Candidate question list.
 * @returns {Question[]} The validated list.
 * @throws {Error} When the data is incomplete or invalid.
 */
export function validateQuestions(questions) {
	if (!Array.isArray(questions) || questions.length !== CONFIG.totalDays) {
		throw new Error(`Expected exactly ${CONFIG.totalDays} questions.`);
	}
	const complete = questions.every((question) => isValidQuestion(question));
	const days = new Set(questions.map((question) => question?.day));
	if (!complete || days.size !== CONFIG.totalDays) throw new Error('Question data is invalid.');
	return questions;
}

/**
 * Loads and validates the questions from the json-server API.
 * @returns {Promise<Question[]>} Loaded questions.
 */
export async function fetchQuestions() {
	const response = await fetch(CONFIG.questionsUrl, { headers: { Accept: 'application/json' } });
	if (!response.ok) throw new Error(`Question request failed with status ${response.status}.`);
	return validateQuestions(await response.json());
}
