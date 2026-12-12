/**
 * Creates an element with an optional class name and text.
 * @param {string} tag Tag name.
 * @param {string} className CSS class(es).
 * @param {string} [text=''] Text content.
 * @returns {HTMLElement} Created element.
 */
export function createElement(tag, className, text = '') {
	const element = document.createElement(tag);
	element.className = className;
	if (text) element.textContent = text;
	return element;
}
