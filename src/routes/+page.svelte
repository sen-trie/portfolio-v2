<script>
	import Film from '@lucide/svelte/icons/film';
	import CodeXml from '@lucide/svelte/icons/code-xml';
	import { getContext, onMount } from 'svelte';
	import { pushState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { fade } from 'svelte/transition';
	import About from './SimpleVersion/About.svelte';
	import Dev from './SimpleVersion/Dev.svelte';
	import { slideImage, slideSizes } from './SimpleVersion/UI/DevCarousel.svelte';
	import Art from './SimpleVersion/Art.svelte';
	import FeaturedGrid from './SimpleVersion/FeaturedGrid.svelte';
	import { projects } from './SimpleVersion/featured.js';
	import devItems from '#lib/db/dev-items.json';

	const images = getContext('images');
	const artCover = getContext('artThumbs')[projects[0].img];
	const devCover = slideImage(images, devItems[0].image[0]);

	let greenVisible = $state(false);
	let showIntro = $state(false);
	let chooserVisited = $state(false);
	let greenSection = $state(null);
	let visitedDev = $state(false);
	let devPrepared = $state(false);
	let visitedArt = $state(false);
	let selectedSide = $state(null);
	const clicked = $derived(selectedSide !== null);

	onMount(() => {
		handleHashChange();
		if (clicked) return;

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting && !greenVisible) {
					chooserVisited = true;
					showIntro = true;
					greenVisible = true;
					observer.disconnect();
				}
			},
			{ threshold: 0.25 }
		);
		observer.observe(greenSection);

		return () => observer.disconnect();
	});

	// Prepare project text off the input path. Slides stay unloaded until Dev opens.
	$effect(() => {
		if (!greenVisible || visitedDev || !window.requestIdleCallback) return;
		const idle = window.requestIdleCallback(() => (devPrepared = true));
		return () => window.cancelIdleCallback(idle);
	});

	function handleHashChange() {
		const hash = window.location.hash;
		if (hash === '#dev' || hash === '#art') {
			// Direct links can render the selected section before scrolling to it.
			greenVisible = true;
			handleClick(hash === '#dev' ? 'left' : 'right');
		} else if (!hash && clicked) {
			// Back to the chooser: restore both covers without replaying the intro.
			chooserVisited = true;
			showIntro = false;
			selectedSide = null;
			greenSection.scrollIntoView({ behavior: 'instant' });
		}
	}

	function handleClick(side) {
		if (side === 'left') visitedDev = true;
		else visitedArt = true;
		selectedSide = side;

		const hash = side === 'left' ? '#dev' : '#art';
		if (window.location.hash !== hash) {
			pushState(resolve(`/${window.location.search}${hash}`), {});
		}

		// The section already spans the viewport. Scroll before new slides force layout.
		greenSection.scrollIntoView({ behavior: 'instant' });
	}
</script>

<svelte:head>
	<link
		rel="preload"
		as="image"
		data-section="art"
		media="not all"
		imagesrcset={artCover.sources.webp}
		imagesizes={projects[0].sizes}
		fetchpriority="high"
	/>
	<link
		rel="preload"
		as="image"
		data-section="dev"
		media="not all"
		imagesrcset={devCover.sources.webp}
		imagesizes={slideSizes}
		fetchpriority="high"
	/>
</svelte:head>

<svelte:window onhashchange={handleHashChange} />

{#snippet switchSideButton()}
	<button
		class="switch-side-button flexbox"
		disabled={!clicked}
		aria-label={selectedSide === 'right' ? 'Switch to Dev' : 'Switch to Art'}
		class:show-side={clicked}
		class:flipped={selectedSide === 'right'}
		onclick={() => handleClick(selectedSide === 'left' ? 'right' : 'left')}
	>
		<div class="button-inner">
			<div class="button-front flexbox" data-side={selectedSide}>
				<CodeXml aria-hidden="true" />
				<p>Dev</p>
			</div>
			<div class="button-back flexbox" data-side={selectedSide}>
				<Film aria-hidden="true" />
				<p>Art</p>
			</div>
		</div>
	</button>
{/snippet}

<div>
	<section class="about notebook-div">
		<About />
	</section>
	{#if greenVisible}{@render switchSideButton()}{/if}
	<section
		class="main notebook-div flexbox"
		style:background-color={selectedSide ? '#054830' : '#f5f0e8'}
		bind:this={greenSection}
	>
		{#if !greenVisible}
			<!-- URL fragments are available to the browser before hydration. -->
			<header id="art" class="entry">
				<div class="content-block"><FeaturedGrid artOpen /></div>
			</header>
			<header id="dev" class="entry">
				<div class="content-block"><h1 class="content-title">Projects</h1></div>
			</header>
		{:else}
			<div
				class="main-dev notebook-div"
				class:expanded={selectedSide === 'left'}
				class:collapsed={selectedSide === 'right'}
				inert={selectedSide === 'right'}
				class:intro={showIntro}
			>
				{#if chooserVisited}
					<button
						onclick={() => handleClick('left')}
						class="cover-all notebook-div flexbox"
						inert={clicked}
						class:dismissed={clicked}
						in:fade={{ delay: 200, duration: 300 }}
					>
						<span class="cover-wrapper flexbox">
							<span class="cover-label">Explore Dev Work</span>
							<enhanced:img src={images['dev_pp.png'].default} alt="" />
						</span>
					</button>
				{/if}
				<div class="content-block" inert={!clicked}>
					{#if visitedDev || devPrepared}<Dev loadSlides={visitedDev} />{/if}
				</div>
				<div class="content-footer" inert={!clicked}>
					<button class="click-button" onclick={() => handleClick('right')}>
						Switch to art side
					</button>
				</div>
			</div>
			<div
				class="main-art notebook-div"
				class:expanded={selectedSide === 'right'}
				class:collapsed={selectedSide === 'left'}
				inert={selectedSide === 'left'}
				class:intro={showIntro}
			>
				{#if chooserVisited}
					<button
						onclick={() => handleClick('right')}
						class="cover-all notebook-div flexbox"
						inert={clicked}
						class:dismissed={clicked}
						in:fade={{ delay: 200, duration: 300 }}
					>
						<span class="cover-wrapper flexbox">
							<span class="cover-label">Explore Art Work</span>
							<enhanced:img src={images['art_pp.png'].default} alt="" />
						</span>
					</button>
				{/if}
				<div class="content-block" inert={!clicked}>
					{#if visitedArt}<Art artOpen={selectedSide === 'right'} />{/if}
				</div>
				<div class="content-footer" inert={!clicked}>
					<button class="click-button" onclick={() => handleClick('left')}>
						Switch to dev side
					</button>
				</div>
			</div>
		{/if}
	</section>
</div>

<style lang="scss">
	.about {
		position: relative;

		&::after {
			content: '';
			position: absolute;
			right: 0;
			bottom: 0;
			width: 100dvw;
			height: 10px;
			z-index: 10;

			background: repeating-linear-gradient(90deg, transparent 0 8px, rgba(0, 0, 0, 0.3) 8px 10px);
			mask: linear-gradient(to bottom, #000 0 60%, transparent 100%);
		}
	}

	section {
		background-color: #f5f0e8;
		color: #000;

		&.main {
			min-height: 100dvh;
			overflow-anchor: none;
		}
	}

	.switch-side-button {
		--button-size: 48px;
		/* The flip already gives tap feedback. Avoid a second fading overlay. */
		-webkit-tap-highlight-color: transparent;
		position: sticky;
		z-index: 10;
		width: fit-content;
		height: var(--button-size);
		top: 0px;
		transform: translateY(28px);
		margin-left: auto;
		margin-right: 32px;
		margin-bottom: calc(-1 * var(--button-size));
		opacity: 0;
		transition: opacity 1s ease;
		perspective: 1000px;
		padding: 0;
		background: transparent;
		border: none;
		overflow: visible;

		:global(svg) {
			width: 24px;
			aspect-ratio: 1;
		}

		&:disabled {
			visibility: hidden;
			transition: none;

			.button-inner {
				transition: none;
			}
		}

		&.show-side {
			opacity: 1;
		}

		.button-inner {
			display: grid;
			height: 100%;
			transition: transform 0.6s;
			transform-style: preserve-3d;
		}

		&.flipped .button-inner {
			transform: rotateX(180deg);
		}

		.button-front,
		.button-back {
			grid-area: 1 / 1;
			height: 100%;
			backface-visibility: hidden;
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 12px;
			padding: 0 24px;
			background-color: rgba(0, 0, 0, 0.7);
			border-radius: var(--border-radius);
			font-weight: 700;
			font-size: 16px;
			color: white;

			&[data-side='left'] {
				&:hover {
					background-color: color-mix(in oklab, #4e2d4a 50%, #ffffff 100%);
					color: black;
				}
			}

			&[data-side='right'] {
				&:hover {
					background-color: color-mix(in oklab, #054830 50%, #ffffff 100%);
					color: black;
				}
			}
		}

		.button-back {
			transform: rotateX(180deg);
		}
	}

	@keyframes enter-panel {
		from {
			opacity: 0;
			transform: translateX(var(--from));
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.intro {
			animation: enter-panel 600ms cubic-bezier(0.215, 0.61, 0.355, 1);
		}
	}

	.main {
		position: relative;
		color: white;
		overflow: clip;

		.entry {
			display: none;
			width: 100%;
			height: 100dvh;
			background-color: #054830;

			&:target {
				display: block;
			}

			&#dev {
				background-color: #4e2d4a;
			}
		}

		> div {
			position: absolute;
			top: 0;
			height: 100dvh;
			width: 100%;
			overflow: visible;
			cursor: pointer;
			transition:
				clip-path 0.6s ease,
				background-color 0.6s ease;

			&:not(.expanded, .collapsed) {
				transition: none;
			}

			&.expanded {
				position: relative;
				cursor: auto;
			}

			&.collapsed {
				pointer-events: none;
			}
		}

		.cover-all {
			position: absolute;
			height: 100dvh;
			width: 100%;
			z-index: 10;
			background-color: #b2a2a9;
			flex-direction: column;
			justify-content: center;
			align-items: flex-start;

			inset: 0;

			&.dismissed {
				opacity: 0;
				visibility: hidden;
				transition:
					opacity 300ms linear 200ms,
					visibility 0s 500ms;
			}

			.cover-wrapper {
				width: 50dvw;
				flex-direction: column;
				transition: transform 0.3s ease;
			}

			&:hover > .cover-wrapper {
				transform: scale(1.05);
			}

			.cover-label {
				text-align: center;
				width: fit-content;
				font-weight: 700;
				font-size: 20px;
				background-color: #4e2d4a;
				color: #cbbfc1;
				padding: 8px 16px;
				border-radius: var(--border-radius);
			}

			img {
				margin-top: 8px;
				width: 128px;
				height: 128px;
			}
		}

		.main-dev {
			background-color: hsla(307, 27%, 24%, 1);
			--from: -100%;
			left: 0;
			clip-path: inset(0 50% 0 0);

			--rule-color: #5e3458;

			&.expanded {
				background-color: #4e2d4a;
				height: fit-content;
				clip-path: inset(0 0 0 0);
			}

			&.collapsed {
				background-color: hsl(307, 27%, 24%);
				clip-path: inset(0 100% 0 0);
			}
		}

		.main-art {
			background-color: #054830;
			--from: 100%;
			right: 0;
			clip-path: inset(0 0 0 50%);

			--rule-color: rgba(9, 92, 63, 0.7);

			&.expanded {
				background-color: hsl(159, 87%, 15%);
				height: fit-content;
				clip-path: inset(0 0 0 0);
			}

			&.collapsed {
				background-color: hsl(159, 87%, 15%);
				clip-path: inset(0 0 0 100%);
			}

			.cover-all {
				align-items: flex-end;
				background-color: #95ad9e;

				.cover-label {
					background-color: #054830;
					color: #b9c6ba;
				}
			}
		}

		.content-footer {
			position: relative;
			z-index: 5;
			background-color: rgba(0, 0, 0, 0.5);
			width: 100%;
			padding: 32px 0;
			margin-top: 56px;

			button {
				margin: auto;
				background-color: #e19898;
				color: #1c0e1a;
				font-size: 20px;
				font-weight: 700;
				padding: 12px 40px;
				border-radius: var(--border-radius);

				&:hover {
					background-color: #1c0e1a;
					color: #e19898;
				}
			}
		}

		.main-art {
			.content-footer button {
				background-color: #eed695;
				color: #1d413c;

				&:hover {
					background-color: #1d413c;
					color: #eed695;
				}
			}
		}
	}

	@media (max-width: 768px) {
		.main .content-footer {
			padding: 24px 0;

			button {
				font-size: 18px;
			}
		}

		.main .cover-all .cover-label {
			font-size: 16px;
		}

		.switch-side-button {
			margin-right: 20px;
			height: 40px;
			margin-bottom: -40px;

			:global(svg) {
				width: 20px;
				height: 20px;
			}

			.button-front,
			.button-back {
				font-size: 14px;
				padding: 0 20px;
			}

			transform: translateY(16px);
		}
	}
</style>
