import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidQuestion, validateQuestions } from '../public/js/api.js';

/**
 * Builds a minimal valid question for a given day.
 * @param {number} day Door number.
 * @returns {Object} Valid question.
 */
function buildQuestion(day) {
	return {
		day,
		type: 'mc',
		question: 'Frage?',
		options: ['A', 'B'],
		correctIndex: 0,
		reward: '🎁',
	};
}

test('isValidQuestion rejects missing options without throwing', () => {
	const question = { day: 1, type: 'mc', question: 'q', reward: 'r', correctIndex: 0 };
	assert.equal(isValidQuestion(question), false);
});

test('validateQuestions rejects null entries as invalid data', () => {
	const questions = Array.from({ length: 24 }, (_, index) => buildQuestion(index + 1));
	questions[5] = null;
	assert.throws(() => validateQuestions(questions), /Question data is invalid/);
});

test('validateQuestions accepts a complete set', () => {
	const questions = Array.from({ length: 24 }, (_, index) => buildQuestion(index + 1));
	assert.equal(validateQuestions(questions).length, 24);
});
