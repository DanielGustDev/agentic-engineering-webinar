import test from 'node:test';
import assert from 'node:assert/strict';
import { isTextAnswerCorrect, normalizeAnswer } from '../public/js/answers.js';

test('normalizeAnswer folds case, umlauts, punctuation and spaces', () => {
	assert.equal(normalizeAnswer('  Stille   Nacht! '), 'stille nacht');
	assert.equal(normalizeAnswer('Vanillekipferl'), 'vanillekipferl');
	assert.equal(normalizeAnswer('Über'), 'ueber');
	assert.equal(normalizeAnswer('Straße'), 'strasse');
});

test('isTextAnswerCorrect accepts every listed variant', () => {
	const question = { acceptedAnswers: ['Nikolaus', 'Nikolo', 'St. Nikolaus'] };
	assert.equal(isTextAnswerCorrect(question, 'nikolo'), true);
	assert.equal(isTextAnswerCorrect(question, 'Sankt Nikolaus'), false);
	assert.equal(isTextAnswerCorrect(question, '  NIKOLAUS '), true);
	assert.equal(isTextAnswerCorrect(question, ''), false);
	assert.equal(isTextAnswerCorrect(question, 'Krampus'), false);
});
