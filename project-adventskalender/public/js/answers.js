/**
 * Normalises a free-text answer for comparison.
 * Trims, lower-cases, folds umlauts, drops punctuation and collapses whitespace.
 * @param {string} value Raw answer.
 * @returns {string} Normalised answer.
 */
export function normalizeAnswer(value) {
	return String(value)
		.toLowerCase()
		.replace(/ä/g, 'ae')
		.replace(/ö/g, 'oe')
		.replace(/ü/g, 'ue')
		.replace(/ß/g, 'ss')
		.replace(/[^a-z0-9\s]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Checks a free-text answer against a question's accepted answers.
 * @param {{acceptedAnswers: string[]}} question Text question.
 * @param {string} value User input.
 * @returns {boolean} True when the answer matches one accepted variant.
 */
export function isTextAnswerCorrect(question, value) {
	const normalized = normalizeAnswer(value);
	if (!normalized) return false;
	return question.acceptedAnswers.some((answer) => normalizeAnswer(answer) === normalized);
}
