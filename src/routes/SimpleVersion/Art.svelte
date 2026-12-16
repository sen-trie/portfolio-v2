<script>
	import { restoreViewerFocus, showViewer, viewerEvents } from './UI/showViewer.js';
	import { getContext } from 'svelte';
	import Gallery from './UI/Gallery.svelte';
	import FeaturedPic from './UI/FeaturedPic.svelte';
	import ArtDialogue from './UI/ArtDialogue.svelte';
	import featuredData from '#lib/db/art-video.json';

	let { artOpen } = $props();
	const thumbnails = getContext('artThumbs');
	// Use the same candidate in the player preview to reuse the loaded grid image.
	const projects = Object.values(featuredData).map((project, index) => {
		const mobile = index === 0 ? 'calc(100vw - 24px)' : 'calc(50vw - 17px)';
		const desktop = index < 2 ? 'min(488px, 50vw - 24px)' : 'min(320px, 33.333vw - 21px)';
		return { ...project, sizes: `(max-width: 768px) ${mobile}, ${desktop}` };
	});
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

<h1 class="content-title">Featured Work</h1>
<div class="featured">
	{#each projects as project, index (project.img)}
		<FeaturedPic
			img={thumbnails[project.img]}
			sizes={artOpen ? project.sizes : '1px'}
			priority={index === 0}
			title={project.title}
			onclick={(event) => {
				opener = event.currentTarget;
				selectedIndex = index;
			}}
		/>
	{/each}
</div>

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
	.featured,
	dialog {
		--art-title-font: 'Nunito', 'Hiragino Sans', 'Yu Gothic', 'Noto Sans CJK JP', sans-serif;
	}

	.featured {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 16px;
	}

	dialog {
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
		.featured {
			gap: 10px;
		}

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
