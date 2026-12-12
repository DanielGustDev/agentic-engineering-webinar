/** @type {AudioContext|null} Lazily created audio context. */
let context = null;

/**
 * Returns (and resumes) the shared audio context, or null when Web Audio is unavailable.
 * @returns {AudioContext|null} Audio context or null.
 */
function getContext() {
	try {
		if (!context) {
			const AudioContextClass = window.AudioContext || window.webkitAudioContext;
			if (!AudioContextClass) return null;
			context = new AudioContextClass();
		}
		if (context.state === 'suspended') context.resume().catch(() => {});
		return context;
	} catch {
		return null;
	}
}

/**
 * Starts one synthesised tone on the given context.
 * @param {AudioContext} audio Audio context.
 * @param {number} frequency Frequency in Hz.
 * @param {number} duration Duration in seconds.
 * @param {OscillatorType} type Wave form.
 * @param {number} volume Peak volume.
 * @param {number} delay Start delay in seconds.
 * @returns {void}
 */
function startTone(audio, frequency, duration, type, volume, delay) {
	const oscillator = audio.createOscillator();
	const gain = audio.createGain();
	const start = audio.currentTime + delay;
	oscillator.type = type;
	oscillator.frequency.value = frequency;
	gain.gain.setValueAtTime(volume, start);
	gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
	oscillator.connect(gain).connect(audio.destination);
	oscillator.start(start);
	oscillator.stop(start + duration);
}

/**
 * Plays a short synthesised tone, silently ignoring audio failures.
 * @param {number} frequency Frequency in Hz.
 * @param {number} duration Duration in seconds.
 * @param {OscillatorType} [type='sine'] Wave form.
 * @param {number} [volume=0.05] Peak volume.
 * @param {number} [delay=0] Start delay in seconds.
 * @returns {void}
 */
function playTone(frequency, duration, type = 'sine', volume = 0.05, delay = 0) {
	const audio = getContext();
	if (!audio) return;
	try {
		startTone(audio, frequency, duration, type, volume, delay);
	} catch {
		/* Audio is optional: never break gameplay. */
	}
}

/**
 * Plays the door-opening sound.
 * @param {boolean} enabled Whether sound is enabled.
 * @returns {void}
 */
export function playDoorSound(enabled) {
	if (!enabled) return;
	playTone(392, 0.09, 'triangle');
	playTone(523, 0.12, 'triangle', 0.05, 0.08);
}

/**
 * Plays the success sound.
 * @param {boolean} enabled Whether sound is enabled.
 * @returns {void}
 */
export function playCorrectSound(enabled) {
	if (!enabled) return;
	playTone(523, 0.12, 'triangle', 0.06, 0);
	playTone(659, 0.12, 'triangle', 0.06, 0.1);
	playTone(784, 0.2, 'triangle', 0.06, 0.2);
}

/**
 * Plays the gentle error sound.
 * @param {boolean} enabled Whether sound is enabled.
 * @returns {void}
 */
export function playWrongSound(enabled) {
	if (!enabled) return;
	playTone(220, 0.18, 'sawtooth', 0.03, 0);
	playTone(196, 0.22, 'sawtooth', 0.03, 0.12);
}
