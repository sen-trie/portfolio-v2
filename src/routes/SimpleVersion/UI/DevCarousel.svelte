<script module>
	export const slideSizes = '(max-width: 768px) calc(100vw - 60px), min(452px, 48vw - 40px)';

	export function slideImage(images, name) {
		return (images[`dev/${name}.webp`] ?? images[`dev/${name}.png`]).default;
	}
</script>

<script>
	import { getContext } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';

	const images = getContext('images');
	let { project, eager, loadSlides } = $props();
	let nearby = $state(false);
	// Keep hidden slides off the network until the cover loads or someone interacts.
	let warmSlides = $state(false);
	function warm() {
		warmSlides = true;
	}
	const count = $derived(project.image.length);
	let current = $state(0);
	let requested = $state(0);
	const ready = new SvelteSet();
	let previous = $state(-1);
	let drag = $state(0);
	let pointer;
	let origin;
	let width;

	function observe(container) {
		if (!loadSlides || eager || warmSlides) return;
		// Load the cover just ahead of scrolling. Keep the rest off the
		// network until at least half the carousel is visible.
		const coverReady = ready.has(0);
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				if (!coverReady) nearby = true;
				else if (entry.intersectionRatio >= 0.5) warm();
			},
			coverReady ? { threshold: 0.5 } : { rootMargin: '160px 0px' }
		);
		observer.observe(container);
		return () => observer.disconnect();
	}

	// Position neighbors on either side without cloned slides or resize measurements.
	function offset(index) {
		const distance = (index - current + count) % count;
		return distance > count / 2 ? distance - count : distance;
	}

	function showRequested() {
		if (current === requested || !ready.has(requested)) return;
		// Recycling the outgoing slide halfway through a transition leaves a
		// hole. Jump directly on interruption, just as for a distant dot.
		previous = previous === -1 && Math.abs(offset(requested)) === 1 ? current : -1;
		current = requested;
	}

	function select(index) {
		warm();
		requested = (index + count) % count;
		showRequested();
	}

	async function loaded(index, image) {
		// Offscreen slides can finish downloading without being decoded.
		// Keep the current slide visible until the replacement can be painted.
		if (index !== current) {
			try {
				await image.decode();
			} catch {
				// A responsive source change may have superseded this request.
				if (!image.complete || !image.naturalWidth) return;
			}
			if (!image.isConnected) return;
		}
		ready.add(index);
		if (eager || count === 1) warm();
		if (index === requested) showRequested();
	}

	function begin(event) {
		if (count < 2 || event.button !== 0 || !event.isPrimary) return;
		warm();
		pointer = event.pointerId;
		origin = event.clientX;
		width = event.currentTarget.clientWidth;
		event.currentTarget.setPointerCapture(pointer);
	}

	function finish(event) {
		if (event.pointerId !== pointer) return;
		const distance = event.clientX - origin;
		if (event.type === 'pointerup' && Math.abs(distance) > 32)
			select(requested - Math.sign(distance));
		pointer = undefined;
		drag = 0;
	}
</script>

<div class="carousel" class:widescreen={project.fit === 'widescreen'} {@attach observe}>
	<div class="stage">
		<div
			class="track"
			role="group"
			aria-label={project.name}
			class:dragging={drag !== 0}
			class:swipe={count > 1}
			onpointerdown={begin}
			onpointermove={(event) => {
				if (event.pointerId !== pointer) return;
				const distance = event.clientX - origin;
				const neighbor = (current - Math.sign(distance) + count) % count;
				drag = ready.has(neighbor) ? Math.max(-width, Math.min(distance, width)) : 0;
			}}
			onpointerup={finish}
			onpointercancel={finish}
			onlostpointercapture={finish}
		>
			{#if loadSlides && (eager || nearby || warmSlides)}
				{#each project.image as name, index (name)}
					<div
						class="slide"
						class:moving={previous !== -1 && (index === current || index === previous)}
						ontransitionend={() => {
							if (index === current) previous = -1;
						}}
						aria-hidden={index !== current}
						style:transform={`translateX(calc(${offset(index) * 100}% + ${drag}px))`}
					>
						{#if index === requested || index === current || (warmSlides && (index === 1 || ready.has(1)))}
							<enhanced:img
								sizes={slideSizes}
								onload={(event) => loaded(index, event.currentTarget)}
								onerror={warm}
								src={slideImage(images, name)}
								decoding="async"
								fetchpriority={index === requested ? 'high' : 'low'}
								alt={Array.isArray(project.imageAlt) ? project.imageAlt[index] : project.imageAlt}
							/>
						{/if}
					</div>
				{/each}
			{/if}
		</div>
		{#if count > 1}
			<button aria-label={`Previous ${project.name} image`} onclick={() => select(requested - 1)}>
				<ChevronLeft size={14} />
			</button>
			<button aria-label={`Next ${project.name} image`} onclick={() => select(requested + 1)}>
				<ChevronRight size={14} />
			</button>
		{/if}
	</div>
	{#if count > 1}
		<div class="dots">
			{#each project.image as name, index (name)}
				<button
					aria-label={`${project.name} image ${index + 1} of ${count}`}
					aria-pressed={index === current}
					onclick={() => select(index)}
				></button>
			{/each}
		</div>
	{/if}
</div>

<style lang="scss">
	.carousel {
		width: 100%;
		aspect-ratio: 16 / 10;
		display: flex;
		flex-direction: column;
	}
	.stage {
		position: relative;
		flex: 1;
	}
	.widescreen {
		aspect-ratio: auto;
		.stage {
			flex: none;
			aspect-ratio: 16 / 9;
		}
		img {
			scale: 1;
		}
	}
	.track,
	.slide {
		position: absolute;
		inset: 0;
	}
	.track {
		overflow: hidden;
		user-select: none;
	}
	.swipe {
		touch-action: pan-y pinch-zoom;
		cursor: grab;
	}
	.dragging {
		cursor: grabbing;
	}
	@media (prefers-reduced-motion: no-preference) {
		.track:not(.dragging) .moving {
			transition: transform 300ms ease-in-out;
		}
	}
	picture,
	img {
		display: block;
		height: 100%;
		width: 100%;
		pointer-events: none;
	}
	img {
		object-fit: cover;
		scale: 0.98;
	}
	button {
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		border-radius: 50%;
	}
	.stage button {
		position: absolute;
		left: 8px;
		top: calc(50% - 12px);
		background: #e19898;
		color: #1c0e1a;
		border: 2px solid rgb(255 255 255 / 30%);
		&:last-child {
			left: auto;
			right: 8px;
		}
	}
	.dots {
		display: flex;
		justify-content: center;
		button::after {
			content: '';
			width: 10px;
			height: 10px;
			border-radius: 50%;
			background: rgb(0 0 0 / 70%);
		}
		button[aria-pressed='true']::after {
			background: #e19898;
		}
	}
	@media (max-width: 768px) {
		.carousel:not(.widescreen) {
			aspect-ratio: 16 / 11;
		}
	}
</style>
