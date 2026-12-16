// Older WebKit releases remove the scrollbar space when the page is locked.
// Measure before locking the page.
export function showViewer(dialog, close) {
	const root = document.documentElement;
	if (!CSS.supports('scrollbar-gutter: stable')) {
		root.style.setProperty('--viewer-gutter', `${window.innerWidth - root.clientWidth}px`);
	}
	root.classList.add('viewer-open');
	dialog.showModal();
	// Touch hit testing can redirect a backdrop tap to nearby native video
	// controls, swallowing the click. Only handle taps that stay outside.
	let start;
	function onStart(event) {
		start = event.touches.length === 1 ? event.touches[0] : null;
	}
	function onEnd(event) {
		if (event.target !== dialog && !(event.target instanceof HTMLVideoElement)) return;
		const end = event.changedTouches[0];
		if (!start || !event.cancelable || end.identifier !== start.identifier) return;
		if (Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) > 8) return;
		if (
			document.elementFromPoint(start.clientX, start.clientY) !== dialog ||
			document.elementFromPoint(end.clientX, end.clientY) !== dialog
		)
			return;
		event.preventDefault();
		close();
	}
	dialog.addEventListener('touchstart', onStart, { passive: true, capture: true });
	dialog.addEventListener('touchend', onEnd, { passive: false, capture: true });
	// Both sections stay mounted on history navigation. Release active media
	// and unlock scrolling when the browser changes sections behind a dialog.
	window.addEventListener('hashchange', close);
	return () => {
		dialog.removeEventListener('touchstart', onStart, true);
		dialog.removeEventListener('touchend', onEnd, true);
		window.removeEventListener('hashchange', close);
		root.classList.remove('viewer-open');
		root.style.removeProperty('--viewer-gutter');
	};
}

// Unmount in one update. Calling dialog.close() first forces a style update
// and leaves the player mounted until the browser dispatches a close event.
export function viewerEvents(close) {
	return {
		onpointerdown(event) {
			if (
				event.target === event.currentTarget &&
				event.button === 0 &&
				event.pointerType === 'mouse'
			) {
				event.preventDefault();
				close();
			}
		},
		onclick(event) {
			if (event.target === event.currentTarget) close();
		},
		oncancel(event) {
			event.preventDefault();
			close();
		}
	};
}

export function restoreViewerFocus(opener) {
	// Play can remove the focused button before the iframe takes focus.
	// Check after unmount so we also respect focus moving to another control.
	requestAnimationFrame(() => {
		if (opener?.isConnected && document.activeElement === document.body)
			opener.focus({ preventScroll: true });
	});
}
