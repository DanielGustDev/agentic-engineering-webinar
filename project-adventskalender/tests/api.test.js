import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

test('isValidQuestion accepts text and speedclick questions', () => {
	const text = {
		day: 1,
		type: 'text',
		question: 'q',
		reward: 'r',
		acceptedAnswers: ['Antwort'],
		hint: 'Tipp',
	};
	const collect = {
		day: 2,
		type: 'speedclick',
		mode: 'collect',
		question: 'q',
		reward: 'r',
		targetCount: 8,
		timeLimitSeconds: 15,
	};
	const order = {
		day: 3,
		type: 'speedclick',
		mode: 'order',
		question: 'q',
		reward: 'r',
		sequence: ['🎁', '⭐'],
		timeLimitSeconds: 20,
	};
	assert.equal(isValidQuestion(text), true);
	assert.equal(isValidQuestion(collect), true);
	assert.equal(isValidQuestion(order), true);
});

test('isValidQuestion rejects incomplete text and speedclick data', () => {
	assert.equal(isValidQuestion({ day: 1, type: 'text', question: 'q', reward: 'r' }), false);
	assert.equal(
		isValidQuestion({
			day: 2,
			type: 'speedclick',
			mode: 'collect',
			question: 'q',
			reward: 'r',
			targetCount: 8,
			timeLimitSeconds: 0,
		}),
		false,
	);
	assert.equal(
		isValidQuestion({
			day: 2,
			type: 'speedclick',
			mode: 'collect',
			question: 'q',
			reward: 'r',
			targetCount: 13,
			timeLimitSeconds: 15,
		}),
		false,
	);
});

test('shipped question data has the agreed type mix', () => {
	const raw = JSON.parse(readFileSync(new URL('../../backend/db.json', import.meta.url), 'utf8'));
	const questions = validateQuestions(raw.questions);
	const counts = questions.reduce((result, question) => {
		result[question.type] = (result[question.type] ?? 0) + 1;
		return result;
	}, {});
	assert.deepEqual(counts, { mc: 14, text: 8, speedclick: 2 });
});
