<script>
	import { restoreViewerFocus, showViewer, viewerEvents } from './UI/showViewer.js';
	import Gallery from './UI/Gallery.svelte';
	import FeaturedGrid from './FeaturedGrid.svelte';
	import ArtDialogue from './UI/ArtDialogue.svelte';
	import { projects } from './featured.js';

	let { artOpen } = $props();
	let opener;
	let selectedIndex = $state(null);
	function closeViewer() {
		restoreViewerFocus(opener);
		selectedIndex = null;
	}
	function step(direction) {
		selectedIndex = (selectedIndex + direction + projects.length) % projects.length;
	}
</script>

<FeaturedGrid
	{artOpen}
	onSelect={(index, button) => {
		opener = button;
		selectedIndex = index;
	}}
/>

<h1 class="content-title">Gallery</h1>
<Gallery {artOpen} />

{#if selectedIndex !== null}
	{@const project = projects[selectedIndex]}
	<dialog
		{@attach (dialog) => showViewer(dialog, closeViewer)}
		aria-label={project.title}
		{...viewerEvents(closeViewer)}
	>
		<ArtDialogue content={project} closeDialog={closeViewer} {step} />
	</dialog>
{/if}

<style lang="scss">
	/* Reuse the same Japanese fallback when a title moves from tile to viewer. */
	dialog {
		--art-title-font: 'Nunito', 'Hiragino Sans', 'Yu Gothic', 'Noto Sans CJK JP', sans-serif;
		width: 100%;
		max-width: 100%;
		height: 100dvh;
		max-height: 100dvh;
		flex-direction: column;
		justify-content: space-between;
		border: none;
		background: transparent;
		padding: 64px 16px;
		margin: auto;
		&[open] {
			display: flex;
			align-items: center;
		}

		&::backdrop {
			background-color: rgb(0 0 0 / 85%);
		}
	}

	@media (min-width: 769px) and (min-height: 541px) {
		dialog {
			padding-block: 5dvh;
			gap: 9px;
		}

		dialog :global(.dialog-next) {
			gap: 58px;
		}

		dialog :global(.dialog-next button) {
			font-size: 0.9rem;
			line-height: 19px;
			padding: 11px 36px;
		}
	}

	@media (max-width: 768px) {
		dialog {
			gap: 24px;
			padding: 48px 0 20px;
		}
	}

	@media (orientation: landscape) and (max-height: 540px) {
		dialog {
			padding: 12px 48px;
			gap: 12px;
		}
	}
</style>
