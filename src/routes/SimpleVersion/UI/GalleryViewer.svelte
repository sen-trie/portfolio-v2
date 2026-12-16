<script module>
	// The browser only pays the initial native controls setup once per page.
	let controlsInitialized = false;
	let playerInitialized = false;
</script>

<script>
	import { showViewer, viewerEvents } from './showViewer.js';
	import { getContext, untrack } from 'svelte';
	import CloseButton from './CloseButton.svelte';
	import GalleryVideo from './GalleryVideo.svelte';
	import ViewerNav from './ViewerNav.svelte';

	let { item, previewSize, neighbors, step, onClose } = $props();
	const images = getContext('images');
	const videos = getContext('videos');
	let motion = $derived(Boolean(item.video || item.motion));
	const clip = $derived(item.video ?? item.motion);
	// Loop tiles already show the exact first frame. Paint it in the dialog
	// before paying the browser's one-time player setup cost. Movies with
	// audio must still start directly from the user's gesture.
	let firstFrame = $state.raw(
		untrack(() => (!playerInitialized && (item.motion || item.loop) && item.poster ? item : null))
	);
	$effect(() => {
		if (!firstFrame) return;
		let timer;
		const frame = requestAnimationFrame(() => {
			timer = setTimeout(() => (firstFrame = null), 0);
		});
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(timer);
		};
	});
	let videoBuffered = $derived(!clip);
	const thumbnails = getContext('artThumbs');
	let view = $derived(item);
	const image = $derived(item.video ? null : images[`art/${view.image}`].default);
	function viewerSizes({ img }) {
		const ratio = img.w / img.h;
		return `(max-width: 768px) 95vw, min(95vw, ${Math.round(720 * ratio)}px, ${(100 * ratio).toFixed(2)}dvh)`;
	}
	// Keep the grid preview behind the full image until the selected view loads.
	let loadedView = $state.raw(null);
	const fullReady = $derived(loadedView === view);
	async function revealImage(event) {
		const img = event.currentTarget;
		const selected = view;
		try {
			await img.decode();
		} catch {
			// Navigation can replace the source before decoding finishes.
			return;
		}
		if (img.isConnected && view === selected) loadedView = selected;
	}
	// Only warm adjacent stills after navigation settles. Avoid fetching entire neighboring movies.
	let settled = $state.raw(untrack(() => item));
	let warm = $state.raw([]);
	// Count the opening tap too. During repeated steps, keep
	// the first frame visible until the next tap would normally have arrived.
	let lastSelection = performance.now();
	let scanDelay = $state(0);
	function navigate(direction) {
		const now = performance.now();
		const interval = now - lastSelection;
		scanDelay = interval < 220 ? Math.max(120, interval + 24) : 0;
		lastSelection = now;
		step(direction);
	}
	const deferClip = $derived(!!clip && scanDelay > 0 && item !== settled);
	// The preview switches immediately. Keep the full still off the network
	// until the loop has buffered, even if someone briefly toggles Still.
	// Paused browsers may suspend buffering, so allow a settled Still to proceed.
	let requestedStill = $derived(!item.motion);
	$effect(() => {
		if (motion || videoBuffered || requestedStill) return;
		const timer = setTimeout(() => (requestedStill = true), 500);
		return () => clearTimeout(timer);
	});
	const loadFull = $derived(
		item.motion
			? requestedStill || (videoBuffered && !deferClip)
			: view === settled || warm.includes(view)
	);
	const nearby = $derived.by(() => {
		const options = item.views ? [item, ...item.views] : [];
		const i = options.indexOf(view);
		return [...neighbors, options[i - 1], options[i + 1]].filter(
			(x) => x && !x.video && x !== view
		);
	});
	// Keep shared neighbors mounted when switching views of the same project.
	const retained = $derived(warm.filter((next) => nearby.includes(next)));
	$effect(() => {
		const selected = view;
		const canWarm = (!image || fullReady) && videoBuffered;
		const candidates = nearby;
		const timer = setTimeout(
			() => {
				settled = selected;
				warm = canWarm ? [...new Set(candidates)] : retained;
			},
			clip && scanDelay ? scanDelay : 120
		);
		return () => clearTimeout(timer);
	});
	// Prepare native controls without a media source when a movie is one step away.
	let preparedFor = $state.raw(null);
	$effect(() => {
		if (clip && !deferClip && firstFrame !== item) {
			playerInitialized = true;
			if (item.video && !item.loop) controlsInitialized = true;
		}
		if (controlsInitialized || clip || !fullReady || !window.requestIdleCallback) return;
		if (!neighbors.some((next) => next.video && !next.loop)) return;
		const current = item;
		const idle = window.requestIdleCallback(() => {
			controlsInitialized = true;
			preparedFor = current;
		});
		return () => {
			window.cancelIdleCallback(idle);
			preparedFor = null;
		};
	});
	// Detached pictures can keep downloading. Clear their responsive sources together
	// so the browser does not fall back to fetching the largest candidate on close.
	function releaseImages(node) {
		return () => {
			for (const img of node.querySelectorAll('img')) {
				if (img.complete) continue;
				img.removeAttribute('src');
				for (const source of img.parentElement.querySelectorAll('source')) {
					source.removeAttribute('srcset');
				}
			}
		};
	}
</script>

<dialog
	{@attach (dialog) => showViewer(dialog, onClose)}
	aria-label={item.alt}
	{...viewerEvents(onClose)}
>
	<CloseButton onclick={onClose} />
	<div class="presentation" class:selectable={!!item.motion}>
		<div class="stage">
			<div
				class="artwork"
				class:video={!!item.video}
				style:--ratio={item.video ? (item.loop ? 1 : 16 / 9) : image.img.w / image.img.h}
			>
				{#if item.poster}
					<!-- Keep the cached first frame underneath both versions during handoff. -->
					{#key item.poster}
						<img src={item.poster} alt="" />
					{/key}
				{/if}
				{#if image}
					{#if item.motion && !fullReady && (!deferClip || !motion)}
						<div class:pending={motion} {@attach releaseImages}>
							<enhanced:img
								src={thumbnails[view.image]}
								sizes="1px"
								fetchpriority="low"
								alt={motion ? '' : view.alt}
							/>
						</div>
					{:else if !item.motion}
						<enhanced:img
							src={thumbnails[view.image]}
							sizes={previewSize}
							alt={loadFull ? '' : view.alt}
						/>
					{/if}
					{#if loadFull}
						<picture {@attach releaseImages} class:pending={motion || !fullReady}>
							{#each Object.entries(image.sources) as [format, srcset] (format)}
								<source {srcset} sizes={viewerSizes(image)} type={`image/${format}`} />
							{/each}
							<img
								src={image.img.src}
								width={image.img.w}
								height={image.img.h}
								alt={view.alt}
								decoding="async"
								onload={revealImage}
							/>
						</picture>
					{/if}
				{/if}
				{#if (clip && !deferClip && firstFrame !== item) || preparedFor === item}
					<GalleryVideo
						mobileAv1={clip && videos[`mobile/${clip}.webm`]}
						mobile={clip && videos[`mobile/${clip}.mp4`]}
						webm={clip && videos[`${clip}.webm`]}
						mp4={clip && videos[`${clip}.mp4`]}
						loop={Boolean(item.motion || item.loop)}
						poster={item.motion || item.loop ? item.poster : undefined}
						active={motion}
						label={item.alt}
						onBuffered={() => (videoBuffered = true)}
					/>
				{/if}
			</div>
		</div>
		{#if item.motion}
			<div role="group" aria-label="Artwork version" class="versions">
				{#each ['Motion', 'Still'] as version (version)}
					<button
						aria-pressed={motion === (version === 'Motion')}
						onclick={() => (motion = version === 'Motion')}
					>
						{version}
					</button>
				{/each}
			</div>
		{/if}
	</div>
	{#if item.views}
		<div {@attach releaseImages} class="views" role="group" aria-label="Project images">
			{#each [item, ...item.views] as option (option.image)}
				<button
					aria-label={option.alt}
					aria-pressed={option.image === view.image}
					onclick={() => (view = option)}
				>
					<enhanced:img src={thumbnails[option.image]} sizes="72px" alt="" />
				</button>
			{/each}
		</div>
	{/if}
	<ViewerNav step={navigate} />
	<div hidden>
		{#each retained as next (next.image)}
			<div {@attach releaseImages}>
				<enhanced:img
					src={images[`art/${next.image}`].default}
					sizes={viewerSizes(images[`art/${next.image}`].default)}
					alt=""
					loading="eager"
					fetchpriority="low"
					decoding="async"
				/>
			</div>
		{/each}
	</div>
</dialog>

<style>
	dialog {
		margin: auto;
		max-width: 100%;
		max-height: 100%;
		width: 100%;
		height: 100dvh;
		padding: 56px 0 max(16px, env(safe-area-inset-bottom));
		background: transparent;
		color: white;
	}
	dialog[open] {
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		place-items: center;
		gap: 16px;
	}

	.views,
	.versions {
		display: flex;
		gap: 16px;
		pointer-events: auto;
	}
	.versions button {
		display: flex;
		align-items: center;
		gap: 8px;
		height: 44px;
		font-size: 18px;
		font-weight: 700;
		text-shadow: 0 1px 4px #000;
	}
	.views button {
		width: clamp(44px, 14vw, 72px);
		height: 44px;
		overflow: hidden;
		border-radius: 8px;
		border: 2px solid transparent;
		opacity: 0.72;
	}
	.views button:hover,
	.views button[aria-pressed='true'] {
		opacity: 1;
		border-color: #eed695;
	}
	.views :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.versions button::before {
		content: '';
		width: 10px;
		height: 10px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.5px currentColor;
	}
	.versions button[aria-pressed='true'],
	.versions button:hover {
		color: #eed695;
	}
	.versions button[aria-pressed='true']::before {
		background: currentColor;
	}
	dialog::backdrop {
		background: rgb(0 0 0 / 85%);
	}

	.presentation {
		display: contents;
		place-items: center;
		width: 95vw;
		height: 100%;
		pointer-events: none;
	}
	.stage {
		container-type: size;
		pointer-events: none;
		width: 95vw;
		height: 100%;
		display: grid;
		place-items: center;
	}
	.artwork {
		position: relative;
		width: min(100cqw, calc(100cqh * var(--ratio)));
		aspect-ratio: var(--ratio);
		pointer-events: auto;
		border-radius: var(--border-radius);
		overflow: hidden;
	}
	.pending {
		visibility: hidden;
	}
	/* Match the player surface until the browser paints the first frame. */
	.artwork.video {
		background: black;
	}
	.artwork :global(img) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	@media (min-width: 769px) {
		.presentation {
			display: grid;
			height: min(720px, 100%, calc(95vw * 9 / 16));
		}
		.selectable {
			position: relative;
			container-type: size;
		}
		.selectable .stage {
			width: min(100cqh, 100cqw - 224px);
		}
		.versions {
			position: absolute;
			left: calc(50% + min(50cqh, 50cqw - 112px) + 16px);
			padding-left: 8px;
			flex-direction: column;
		}
		.versions button {
			height: 22px;
			position: relative;
		}
		.versions button::after {
			content: '';
			position: absolute;
			inset: -8px;
		}
	}
</style>
