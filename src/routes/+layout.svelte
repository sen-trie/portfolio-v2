<script>
	import '../app.scss';
	import { setContext } from 'svelte';

	let { children } = $props();

	function simplify(obj, path) {
		return Object.fromEntries(
			Object.entries(obj).map(([key, value]) => [key.split(path)[1], value])
		);
	}

	const svgImages = import.meta.glob('../lib/assets/images/**/*.svg', {
		eager: true,
		import: 'default'
	});

	const images = import.meta.glob(
		[
			'../lib/assets/images/**/*.{jpg,jpeg,png,webp,apng}',
			'!../lib/assets/images/dev/**'
		],
		{
			eager: true,
			query: {
				enhanced: true
			}
		}
	);

	// The carousel displays at most 452 CSS pixels on desktop.
	const projects = import.meta.glob('../lib/assets/images/dev/*.{png,webp}', {
		eager: true,
		query: { enhanced: true, w: '384;480;640;768;960', format: 'webp', quality: 85 }
	});

	const videos = import.meta.glob('../lib/assets/videos/**/*.{mp4,webm,mov}', {
		eager: true,
		import: 'default'
	});

	setContext('images', simplify({ ...images, ...projects }, '/assets/images/'));
	setContext('svg', simplify(svgImages, '/assets/images/'));
	setContext('videos', simplify(videos, '/assets/videos/'));
</script>

<div class="main-body article-body">
	{@render children()}
</div>

<style>
	.article-body {
		margin: 0 auto;
		flex-grow: 1;
		width: 100%;
	}
</style>
