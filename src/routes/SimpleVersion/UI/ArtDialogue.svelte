<script>
	import { getContext } from 'svelte';
	import CirclePlay from '@lucide/svelte/icons/circle-play';
	import ProjectDescription from './ProjectDescription.svelte';
	import ViewerNav from './ViewerNav.svelte';
	import CloseButton from './CloseButton.svelte';
	let { content, closeDialog, step } = $props();
	const watchUrl = $derived(
		content.url.replace('/embed/', '/watch?v=').replace(/[?&]si=[^&]+/, '')
	);
	const embedUrl = $derived.by(() => {
		const url = new URL(content.url.replace('www.youtube.com', 'www.youtube-nocookie.com'));
		url.searchParams.set('autoplay', '1');
		url.searchParams.set('playsinline', '1');
		return url.href;
	});
	const thumbnails = getContext('artThumbs');
	// A new project resets the preview and detaches any playing embed.
	let preview = $derived(content.img);
	let loading = $state(false);
	function play() {
		loading = true;
		preview = null;
	}
</script>

<CloseButton onclick={closeDialog} />

<div class="dialog-wrapper flexbox">
	<div class="dialog-content">
		<div class="video-container">
			{#if preview}
				<button class="play" aria-label={`Play ${content.title}`} onclick={play}>
					<enhanced:img src={thumbnails[preview]} sizes={content.sizes} alt="" />
					<CirclePlay size={64} strokeWidth={1.5} aria-hidden="true" />
				</button>
			{:else}
				{#if loading}
					<div class="iframe-loader" role="status">Loading…</div>
				{/if}
				<iframe
					src={embedUrl}
					title={content.title}
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
					referrerpolicy="strict-origin-when-cross-origin"
					allowfullscreen
					onload={() => (loading = false)}
				></iframe>
			{/if}
		</div>

		<div class="video-info">
			<h2>{content.title}</h2>
			<h4><i>{content.date}</i></h4>
			<a target="_blank" rel="external noopener noreferrer" href={watchUrl}>
				<u>{watchUrl.replace('https://', '')}</u>
			</a>
			<br />
			<h3><ProjectDescription text={content.desc} /></h3>
		</div>
	</div>
</div>

<ViewerNav {step} />

<style lang="scss">
	.dialog-wrapper {
		pointer-events: none;
		flex-grow: 1;
		overflow: hidden;
		padding: 32px 16px;
		max-height: max(1000px, calc(100dvh - 24rem));
	}

	.dialog-content {
		pointer-events: auto;
		position: relative;
		display: flex;
		margin: 0 auto;
		width: min(100%, 1200px);
		min-height: 50dvh;
		max-height: 100%;
		justify-content: space-between;
		background-color: color-mix(in oklab, #054830 20%, hsl(0, 0%, 5%) 100%);
		border-radius: var(--border-radius);
		overflow: hidden;

		.video-container {
			position: relative;
			width: 60%;
			height: auto;
			overflow: hidden;

			background: black;

			.play,
			iframe {
				position: absolute;
				inset: 0;
				width: 100%;
				height: 100%;
				border: none;
			}

			.play {
				display: grid;
				place-items: center;
				color: white;

				img {
					position: absolute;
					inset: 0;
					width: 100%;
					height: 100%;
					object-fit: contain;
				}

				:global(svg) {
					position: relative;
					background-color: rgb(0 0 0 / 55%);
					border-radius: 50%;
				}

				&:hover,
				&:focus-visible {
					color: #eed695;
				}
			}

			.iframe-loader {
				position: absolute;
				inset: 0;
				display: flex;
				align-items: center;
				justify-content: center;
				color: #fff;
				background: rgba(0, 0, 0, 0.7);
				z-index: 1;
			}
		}

		.video-info {
			color: white;
			width: 40%;
			text-align: left;
			padding: 20px 28px;
			max-height: 100%;
			overflow-y: auto;
			overflow-wrap: anywhere;
			overscroll-behavior: contain;
			scrollbar-width: none;

			&::-webkit-scrollbar {
				display: none;
			}
			-webkit-overflow-scrolling: touch;

			h2 {
				font-family: var(--art-title-font);
			}

			h4 {
				margin: 6px 0 16px;
				padding-bottom: 12px;
				border-bottom: 2px solid white;
				color: rgba(255, 255, 255, 0.5);
			}

			a {
				margin-bottom: 8px;
				display: inline-block;
			}

			h3 {
				font-weight: 400;
			}
		}
	}

	@media (max-width: 768px) {
		.dialog-content {
			flex-direction: column;
			width: 100%;
			max-height: calc(100dvh - 0px);
			justify-content: flex-start;

			.video-container,
			.video-info {
				width: 100%;
			}

			.video-container,
			iframe {
				min-height: 30dvh;
			}

			.video-info {
				height: fit-content;
				max-height: 50dvh;
				padding: 16px 20px;
			}
		}
	}
</style>
