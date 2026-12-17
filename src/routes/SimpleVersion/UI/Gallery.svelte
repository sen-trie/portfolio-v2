<script>
	import CircleSpeedLines from '@lucide/svelte/icons/circle-speed-lines';
	import Images from '@lucide/svelte/icons/images';
	import CirclePlay from '@lucide/svelte/icons/circle-play';
	import { getContext, tick } from 'svelte';
	import { MediaQuery, SvelteSet } from 'svelte/reactivity';
	import { categories, gallery } from '#lib/db/gallery.js';
	import GalleryViewer from './GalleryViewer.svelte';
	import { restoreViewerFocus } from './showViewer.js';

	let { artOpen } = $props();
	const thumbnails = getContext('artThumbs');
	const posters = import.meta.glob('#lib/assets/videos/posters/*.webp', {
		eager: true,
		import: 'default'
	});
	const tiles = gallery.map((item) => {
		const { w, h } = thumbnails[item.image].img;
		const clip = item.motion ?? item.video;
		const poster = clip ? posters[`/src/lib/assets/videos/posters/${clip}.webp`] : undefined;
		return { ...item, poster, ratio: Math.min(w / h, 16 / 9) };
	});
	const mobile = new MediaQuery('(max-width: 768px)');
	let perRow = $derived(mobile.current ? 2 : 3);
	let limit = $derived(mobile.current ? 10 : 9);
	// A sliver of the grid can be visible below Featured Work. Wait until
	// the gallery is in reach before downloading previews for hidden filters.
	let galleryInReach = $state(false);
	// Keep cached previews for distant rows. Upgrade only as they approach the viewport.
	const upgraded = new SvelteSet();
	function observeExpansion(node) {
		$effect(() => {
			if (!expanded || !artOpen || selectedIndex !== null) return;
			// A fast scroll can cross several rows in one frame. Give them a
			// chance to leave the preload area before requesting sharper images.
			const nearby = new SvelteSet();
			let timer;
			let loading = 0;
			function upgradeNearby() {
				timer = undefined;
				// Limit competing downloads if a video opens mid-scroll.
				for (const tile of nearby) {
					if (loading >= 3) break;
					nearby.delete(tile);
					observer.unobserve(tile);
					if (upgraded.has(tile.dataset.image)) continue;
					upgraded.add(tile.dataset.image);
					loading++;
					upgradeFinished(tile.querySelector('img'));
				}
			}
			async function upgradeFinished(image) {
				await tick();
				// A resize or filter change can replace the source during decoding.
				await image.decode().catch(() => {});
				loading--;
				if (!timer && nearby.size) upgradeNearby();
			}
			const observer = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (entry.isIntersecting) nearby.add(entry.target);
						else nearby.delete(entry.target);
					}
					clearTimeout(timer);
					if (nearby.size) timer = setTimeout(upgradeNearby, 300);
				},
				{ rootMargin: '240px 0px' }
			);
			// Include the initial rows too, since the cutoff changes on rotation.
			for (const tile of node.querySelectorAll('[data-image]:not([hidden])'))
				observer.observe(tile);
			return () => {
				clearTimeout(timer);
				nearby.clear();
				observer.disconnect();
			};
		});
	}
	function observeGallery(node) {
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					galleryInReach = true;
					observer.disconnect();
				}
			},
			{ rootMargin: '0px 0px -96px' }
		);
		observer.observe(node);
		return () => observer.disconnect();
	}
	let active = $state('All');
	let expanded = $state(false);
	let selectedIndex = $state(null);
	// Reuse the same player on click. Ignore brief passes over tiles and touch scrolling.
	let candidate = $state.raw(null);
	let prepared = $state.raw(null);
	function prepare(item) {
		if ((item.video || item.motion) && !navigator.connection?.saveData) candidate = item;
	}
	$effect(() => {
		const item = candidate;
		if (!item || !artOpen || selectedIndex !== null || !layout[item.image]) return;
		const timer = setTimeout(() => (prepared = item), 150);
		return () => {
			clearTimeout(timer);
			prepared = null;
		};
	});
	const viewerItem = $derived(selectedIndex === null ? prepared : filtered[selectedIndex]);
	// Scrolling a tile into view can fire the observer during the opening
	// click. Let the viewer take priority over building the hidden grid.
	let gridPrepared = $state(false);
	$effect(() => {
		if (gridPrepared || !galleryInReach || selectedIndex !== null || !artOpen) return;
		// Leave the first paint after dismissal free of thumbnail work too.
		let frame = requestAnimationFrame(() => {
			frame = requestAnimationFrame(() => (gridPrepared = true));
		});
		return () => cancelAnimationFrame(frame);
	});
	let filtered = $derived(tiles.filter((item) => active === 'All' || item.tags.includes(active)));
	function offset(direction) {
		return (selectedIndex + direction + filtered.length) % filtered.length;
	}
	function closeViewer() {
		restoreViewerFocus(opener);
		// Restoring keyboard focus is not a new request to prepare the clip.
		requestAnimationFrame(() => {
			if (selectedIndex === null) opener = null;
		});
		selectedIndex = null;
	}
	let opener;
	function step(direction) {
		selectedIndex = offset(direction);
	}

	// Keep one keyed list across filters. Only row proportions and visibility change.
	const visible = $derived(expanded ? filtered : filtered.slice(0, limit));
	function arrange(items) {
		const positions = {};
		for (let i = 0; i < items.length; i += perRow) {
			const row = items.slice(i, i + perRow);
			const total = row.reduce((sum, tile) => sum + tile.ratio, 0);
			for (const tile of row) {
				positions[tile.image] = {
					extra: i >= limit,
					share: row.length === 1 ? 1 / perRow : tile.ratio / total,
					gaps: row.length === 1 ? perRow - 1 : row.length - 1
				};
			}
		}
		return positions;
	}
	const layout = $derived(arrange(visible));
	// On phones, reuse a filter's first-page candidate instead of fetching two sizes.
	const filterLayout = $derived.by(() => {
		if (!mobile.current || navigator.connection?.saveData) return {};
		const positions = {};
		for (const category of categories) {
			const firstPage = tiles
				.filter((tile) => category === 'All' || tile.tags.includes(category))
				.slice(0, limit);
			for (const [image, position] of Object.entries(arrange(firstPage))) {
				if (!positions[image] || position.share > positions[image].share)
					positions[image] = position;
			}
		}
		return positions;
	});

	function gridSize(image, position) {
		const prepared = filterLayout[image];
		if (!position || (position.extra && !upgraded.has(image))) return previewSize(prepared);
		return previewSize(prepared?.share > position.share ? prepared : position);
	}

	// Use the row's actual width. Hidden tiles only need a small cached preview.
	function previewSize(position) {
		if (!position) return '1px';
		const width = mobile.current ? '100vw - 24px' : 'min(992px, 100vw - 32px)';
		const gaps = position.gaps * (mobile.current ? 10 : 16);
		// The browser reevaluates vw before the new row layout is ready.
		// Ignore the outgoing layout across the breakpoint.
		const size = `calc((${width} - ${gaps}px) * ${position.share})`;
		return mobile.current ? `(max-width: 768px) ${size}, 1px` : `(max-width: 768px) 1px, ${size}`;
	}

	async function toggleGallery(event) {
		const button = event.currentTarget;
		const top = button.getBoundingClientRect().top;
		expanded = !expanded;
		if (!expanded) {
			await tick();
			window.scrollBy(0, button.getBoundingClientRect().top - top);
		}
	}

	function filterBy(category) {
		if (category === active) return;
		active = category;
		expanded = false;
	}
</script>

<div role="group" aria-label="Filter gallery" class="filters">
	{#each categories as category (category)}
		<button aria-pressed={category === active} onclick={() => filterBy(category)}>
			{category}
		</button>
	{/each}
</div>

<div class="gallery" {@attach observeGallery} {@attach observeExpansion}>
	{#each gridPrepared ? tiles : visible as item (item.image)}
		{@const position = layout[item.image]}
		<button
			class="tile"
			data-image={item.image}
			hidden={!position}
			style:--share={position?.share}
			style:--gaps={position?.gaps}
			style:aspect-ratio={item.ratio}
			onpointermove={(event) => {
				if (event.pointerType === 'mouse') prepare(item);
			}}
			onpointerleave={() => (candidate = null)}
			onfocus={(event) => {
				if (event.currentTarget !== opener && event.currentTarget.matches(':focus-visible'))
					prepare(item);
			}}
			onblur={() => (candidate = null)}
			onclick={(event) => {
				candidate = null;
				opener = event.currentTarget;
				selectedIndex = filtered.indexOf(item);
			}}
			aria-label={`${item.video ? 'Play' : 'View'} ${item.alt}${item.motion ? ', still and motion versions' : item.views ? ', multiple views' : ''}`}
		>
			<enhanced:img
				src={item.motion || item.loop ? item.poster : thumbnails[item.image]}
				sizes={gridSize(item.image, position)}
				alt={item.alt}
				loading={artOpen ? 'eager' : 'lazy'}
				fetchpriority={position ? 'auto' : 'low'}
				decoding="async"
			/>
			{#if position && item.video && !item.loop && item.poster}
				<!-- The movie opens on its first frame, independently of the grid cover. -->
				<span hidden><img src={item.poster} alt="" fetchpriority="low" /></span>
			{/if}
			{#if item.views || item.motion || item.video}
				{@const Icon = item.views
					? Images
					: item.motion || item.loop
						? CircleSpeedLines
						: CirclePlay}
				<span class="badge" aria-hidden="true">
					<Icon size={24} />
				</span>
			{/if}
		</button>
	{/each}
</div>

{#if filtered.length > limit}
	<button class="click-button more" aria-expanded={expanded} onclick={toggleGallery}>
		{expanded ? 'Show less' : 'Show more'}
	</button>
{/if}

{#if viewerItem}
	<GalleryViewer
		open={selectedIndex !== null}
		item={viewerItem}
		previewSize={previewSize(layout[viewerItem.image])}
		neighbors={selectedIndex === null ? [] : [filtered[offset(-1)], filtered[offset(1)]]}
		{step}
		onClose={closeViewer}
	/>
{/if}

<style>
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 0 clamp(12px, 3vw, 32px);
		margin: 12px 0 24px;
	}
	.filters button {
		-webkit-tap-highlight-color: transparent;
		min-height: 44px;
		font-size: clamp(14px, 3.6vw, 18px);
		font-weight: 700;
		border-bottom: 3px solid transparent;
	}
	.filters button:hover,
	button[aria-pressed='true'] {
		color: #eed695;
	}
	button[aria-pressed='true'] {
		border-color: currentColor;
	}
	.gallery {
		--gap: 16px;
		display: flex;
		flex-wrap: wrap;
		gap: var(--gap);
		align-items: flex-start;
	}
	.tile {
		-webkit-tap-highlight-color: transparent;
		position: relative;
		flex: none;
		width: calc((100% - var(--gaps) * var(--gap)) * var(--share));
		min-width: 0;
		overflow: hidden;
		isolation: isolate;
		border: 2px solid rgba(255, 255, 255, 0.2);
		border-radius: var(--border-radius);
		background: #0f221f;
	}
	img {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.badge {
		display: grid;
		place-items: center;
		position: absolute;
		bottom: 10px;
		left: 10px;
		padding: 8px 10px;
		border-radius: var(--border-radius);
		background: rgba(0, 0, 0, 0.7);
		color: #eed695;
		pointer-events: none;
	}
	.more {
		transition: none;
		margin: 24px auto;
		background: #eed695;
		color: #1d413c;
	}
	.more:hover {
		background: #0f221f;
		color: #eed695;
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		img {
			transition: transform 220ms ease-out;
		}
		.tile:hover img {
			transform: scale(1.04);
		}
	}
	@media (max-width: 768px) {
		.badge {
			padding: 5px 7px;
			bottom: 6px;
			left: 6px;
		}
		.badge :global(svg) {
			width: 20px;
			height: 20px;
		}
		.gallery {
			--gap: 10px;
		}
		.filters {
			margin: 6px 0 16px;
		}
	}
</style>
