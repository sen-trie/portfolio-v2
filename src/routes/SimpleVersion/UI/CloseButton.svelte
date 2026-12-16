<script>
	import X from '@lucide/svelte/icons/x';
	let { onclick } = $props();
</script>

<button {onclick} aria-label="Close viewer">
	<X aria-hidden="true" />
</button>

<style>
	button {
		position: fixed;
		top: calc(8px + env(safe-area-inset-top));
		right: calc(12px + env(safe-area-inset-right));
		z-index: 2;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		color: white;
	}
	button:focus {
		outline: none;
	}
	button:hover,
	button:focus-visible {
		color: #eed695;
	}
	button:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: -4px;
		border-radius: var(--border-radius);
	}
</style>
