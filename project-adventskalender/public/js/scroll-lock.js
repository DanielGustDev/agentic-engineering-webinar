/** Number of currently open modals. */
let lockCount = 0;

/** Scroll position saved before the first lock. */
let savedScrollY = 0;

/**
 * Locks page scrolling while at least one modal is open.
 * @returns {void}
 */
export function lockScroll() {
	lockCount += 1;
	if (lockCount > 1) return;
	savedScrollY = window.scrollY;
	document.body.style.position = 'fixed';
	document.body.style.top = `-${savedScrollY}px`;
	document.body.style.width = '100%';
}

/**
 * Releases the scroll lock when the last modal closes.
 * @returns {void}
 */
export function unlockScroll() {
	if (lockCount === 0) return;
	lockCount -= 1;
	if (lockCount > 0) return;
	document.body.style.position = '';
	document.body.style.top = '';
	document.body.style.width = '';
	window.scrollTo(0, savedScrollY);
}
