/**
 * Global configuration for Grummels Adventskalender.
 * @type {Readonly<{storageKey: string, totalDays: number, questionsUrl: string}>}
 */
export const CONFIG = Object.freeze({
	storageKey: 'adventskalender.v1',
	totalDays: 24,
	questionsUrl: '/questions',
});
