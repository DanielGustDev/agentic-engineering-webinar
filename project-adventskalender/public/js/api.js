import { CONFIG } from './config.js';

/**
 * @typedef {Object} Question
 * @property {number} day Door number (1–24).
 * @property {'mc'} type Question type.
 * @property {string} question Question text.
 * @property {string[]} options Answer options.
 * @property {number} correctIndex Index of the correct option.
 * @property {string} reward Reward shown after solving.
 */

/**
 * Checks the option-related fields of a question.
 * @param {Question} question Question to validate.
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
 * Validates a single question object.
 * @param {unknown} question Candidate question.
 * @returns {boolean} True when the question is complete and valid.
 */
export function isValidQuestion(question) {
	const baseValid =
		Boolean(question) &&
		Number.isInteger(question.day) &&
		question.day >= 1 &&
		question.day <= CONFIG.totalDays &&
		question.type === 'mc' &&
		typeof question.question === 'string' &&
		typeof question.reward === 'string';
	return baseValid && hasValidOptions(question);
}

/**
 * Validates the full question set: exactly one valid question per day.
 * @param {unknown} questions Candidate question list.
 * @returns {Question[]} The validated list.
 * @throws {Error} When the data is incomplete or invalid.
 */
export function validateQuestions(questions) {
	if (!Array.isArray(questions) || questions.length !== CONFIG.totalDays) {
		throw new Error('Expected exactly 24 questions.');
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
