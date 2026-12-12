/** Layout classes that make the grid intentionally irregular. */
const LAYOUT_CLASSES = Object.freeze({
	1: 'door--wide',
	5: 'door--tall',
	9: 'door--wide',
	13: 'door--tall',
	17: 'door--wide',
	21: 'door--tall',
	24: 'door--feature',
});

/** Human readable status labels. */
const STATUS_LABELS = Object.freeze({ locked: 'verriegelt', open: 'offen', solved: 'gelöst' });

/** Small icons that carry the status in addition to colour. */
const STATUS_ICONS = Object.freeze({ locked: '🔒', open: '✨', solved: '✓' });

/**
 * @typedef {Object} DoorModel
 * @property {number} day Door number.
 * @property {'solved'|'open'|'locked'} status Visual status.
 * @property {boolean} showHint Whether the first-visit hint is shown.
 */

/**
 * Builds the class list for a door.
 * @param {DoorModel} door Door model.
 * @returns {string} CSS class string.
 */
function buildDoorClasses(door) {
	const classes = ['door', `door--${door.status}`];
	if (LAYOUT_CLASSES[door.day]) classes.push(LAYOUT_CLASSES[door.day]);
	if (door.status === 'open') classes.push('door--current');
	if (door.day === 24) classes.push('door--finale');
	return classes.join(' ');
}

/**
 * Creates the little "Start!" hint badge.
 * @returns {HTMLSpanElement} Hint element.
 */
function createHint() {
	const hint = document.createElement('span');
	hint.className = 'door__hint';
	hint.setAttribute('aria-hidden', 'true');
	hint.textContent = 'Start!';
	return hint;
}

/**
 * Creates the visible content of a door.
 * @param {DoorModel} door Door model.
 * @returns {HTMLElement[]} Child elements.
 */
function createDoorContent(door) {
	const number = document.createElement('span');
	number.className = 'door__number';
	number.textContent = String(door.day);
	const icon = document.createElement('span');
	icon.className = 'door__icon';
	icon.setAttribute('aria-hidden', 'true');
	icon.textContent = STATUS_ICONS[door.status];
	const label = document.createElement('span');
	label.className = 'door__label';
	label.textContent = door.day === 24 ? 'Finale' : STATUS_LABELS[door.status];
	const children = [number, icon, label];
	if (door.showHint) children.push(createHint());
	return children;
}

/**
 * Creates a single door button.
 * @param {DoorModel} door Door model.
 * @param {(day: number) => void} onSelect Selection callback.
 * @returns {HTMLButtonElement} Door button.
 */
function createDoor(door, onSelect) {
	const button = document.createElement('button');
	button.type = 'button';
	button.className = buildDoorClasses(door);
	button.dataset.day = String(door.day);
	button.disabled = door.status !== 'open';
	button.setAttribute('aria-label', `Türchen ${door.day} – ${STATUS_LABELS[door.status]}`);
	if (door.status === 'open') button.setAttribute('aria-current', 'true');
	button.append(...createDoorContent(door));
	if (!button.disabled) {
		button.addEventListener('click', () => onSelect(door.day));
		button.addEventListener('animationend', () => button.classList.remove('is-opening'));
	}
	return button;
}

/**
 * Renders all doors into the calendar container.
 * @param {HTMLElement} container Calendar container.
 * @param {DoorModel[]} doors Door models in display order.
 * @param {(day: number) => void} onSelect Selection callback.
 * @returns {void}
 */
export function renderCalendar(container, doors, onSelect) {
	const fragment = document.createDocumentFragment();
	doors.forEach((door) => fragment.append(createDoor(door, onSelect)));
	container.replaceChildren(fragment);
}
