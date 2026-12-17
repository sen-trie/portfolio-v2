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
			'!../lib/assets/images/art/**',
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

	// Width descriptors let the viewer request a screen-sized image on high-DPI phones.
	const artwork = import.meta.glob(
		['../lib/assets/images/art/**/*.{jpg,jpeg,png,webp,apng}', '!../lib/assets/images/art/tb*'],
		{
			eager: true,
			query: { enhanced: true, w: '768;1080;1440;1920;2560', format: 'webp', quality: 88 }
		}
	);
	// Separate preview sizes from the full artwork used by the gallery viewer.
	const galleryThumbs = import.meta.glob(
		['../lib/assets/images/art/*.{jpg,jpeg,png,webp,apng}', '!../lib/assets/images/art/tb*'],
		{
			eager: true,
			import: 'default',
			query: { enhanced: true, w: '224;320;384;512;640', format: 'webp', quality: 78 }
		}
	);
	const viewThumbs = import.meta.glob('../lib/assets/images/art/*/*.webp', {
		eager: true,
		import: 'default',
		query: { enhanced: true, imgWidth: 480, format: 'webp', quality: 85 }
	});
	const featuredThumbs = import.meta.glob('../lib/assets/images/art/tb*.{jpg,jpeg,png,webp}', {
		eager: true,
		import: 'default',
		query: { enhanced: true, w: '320;384;512;640;768;960', format: 'webp', quality: 79 }
	});

	const videos = import.meta.glob('../lib/assets/videos/**/*.{mp4,webm,mov}', {
		eager: true,
		import: 'default'
	});

	setContext(
		'artThumbs',
		simplify({ ...galleryThumbs, ...featuredThumbs, ...viewThumbs }, '/assets/images/art/')
	);
	setContext('images', simplify({ ...images, ...projects, ...artwork }, '/assets/images/'));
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
