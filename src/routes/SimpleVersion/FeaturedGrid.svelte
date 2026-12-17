<script>
	import { getContext } from 'svelte';
	import FeaturedPic from './UI/FeaturedPic.svelte';
	import { projects } from './featured.js';

	let { artOpen, onSelect } = $props();
	const thumbnails = getContext('artThumbs');
</script>

<h1 class="content-title">Featured Work</h1>
<div class="featured">
	{#each projects as project, index (project.img)}
		<FeaturedPic
			img={thumbnails[project.img]}
			sizes={artOpen ? project.sizes : '1px'}
			priority={index === 0}
			preview={!onSelect}
			title={project.title}
			onclick={(event) => onSelect?.(index, event.currentTarget)}
		/>
	{/each}
</div>

<style>
	.featured {
		--art-title-font: 'Nunito', 'Hiragino Sans', 'Yu Gothic', 'Noto Sans CJK JP', sans-serif;
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 16px;
	}

	@media (max-width: 768px) {
		.featured {
			gap: 10px;
		}
	}
</style>
