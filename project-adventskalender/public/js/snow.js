/** Number of generated snowflakes. */
const FLAKE_COUNT = 28;

/**
 * Creates one snowflake element with randomised motion.
 * @returns {HTMLSpanElement} Snowflake element.
 */
function createFlake() {
	const flake = document.createElement('span');
	flake.className = 'snowflake';
	flake.style.left = `${Math.random() * 100}%`;
	flake.style.animationDelay = `${Math.random() * -12}s`;
	flake.style.animationDuration = `${9 + Math.random() * 10}s`;
	flake.style.opacity = `${0.25 + Math.random() * 0.55}`;
	flake.style.width = `${4 + Math.random() * 6}px`;
	flake.style.height = flake.style.width;
	return flake;
}

/**
 * Fills the snow layer with flakes, unless reduced motion is preferred.
 * @param {HTMLElement} container Snow layer.
 * @returns {void}
 */
export function createSnow(container) {
	if (!container || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const fragment = document.createDocumentFragment();
	for (let index = 0; index < FLAKE_COUNT; index += 1) fragment.append(createFlake());
	container.replaceChildren(fragment);
}
