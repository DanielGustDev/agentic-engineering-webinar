/**
 * Global configuration for Grummels Adventskalender.
 * @type {Readonly<{storageKey: string, totalDays: number, questionsUrl: string, soundDefault: boolean}>}
 */
export const CONFIG = Object.freeze({
	storageKey: 'adventskalender.v1',
	totalDays: 24,
	questionsUrl: '/questions',
	soundDefault: true,
});
