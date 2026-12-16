<script>
	import ProjectDescription from './ProjectDescription.svelte';
	import ViewerNav from './ViewerNav.svelte';
	import CloseButton from './CloseButton.svelte';
	let { content, closeDialog, step } = $props();
	const watchUrl = $derived(
		content.url.replace('/embed/', '/watch?v=').replace(/[?&]si=[^&]+/, '')
	);
	const embedUrl = $derived.by(() => {
		const url = new URL(content.url.replace('www.youtube.com', 'www.youtube-nocookie.com'));
		url.searchParams.set('playsinline', '1');
		return url.href;
	});
	let loadingUrl = $derived(embedUrl);
</script>

<CloseButton onclick={closeDialog} />

<div class="dialog-wrapper flexbox">
	<div class="dialog-content">
		<div class="video-container">
			{#key embedUrl}
				{#if loadingUrl}
					<div class="iframe-loader" role="status">Loading…</div>
				{/if}
				<iframe
					src={embedUrl}
					onload={() => (loadingUrl = null)}
					title={content.title}
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
					referrerpolicy="strict-origin-when-cross-origin"
					allowfullscreen
				></iframe>
			{/key}
		</div>

		{#key content.img}
			<div class="video-info">
				<h2>{content.title}</h2>
				<h4><i>{content.date}</i></h4>
				<a target="_blank" rel="external noopener noreferrer" href={watchUrl}>
					<u>{watchUrl.replace('https://', '')}</u>
				</a>
				<br />
				<h3><ProjectDescription text={content.desc} /></h3>
			</div>
		{/key}
	</div>
</div>

<ViewerNav {step} />

<style lang="scss">
	.dialog-wrapper {
		pointer-events: none;
		flex: 1;
		width: 100%;
		container-type: size;
		overflow: hidden;
		padding: 20px 16px;
	}

	.dialog-content {
		pointer-events: auto;
		position: relative;
		display: flex;
		margin: 0 auto;
		width: min(100%, 1080px);
		height: min(70dvh, 517px);
		max-height: 100%;
		justify-content: space-between;
		background-color: color-mix(in oklab, #054830 20%, hsl(0, 0%, 5%) 100%);
		border-radius: var(--border-radius);
		overflow: hidden;

		.video-container {
			position: relative;
			width: 60%;
			flex: none;
			overflow: hidden;

			.iframe-loader {
				position: absolute;
				inset: 0;
				display: grid;
				place-items: center;
				color: #fff;
				background: rgba(0, 0, 0, 0.7);
				z-index: 1;
				pointer-events: none;
			}

			iframe {
				position: absolute;
				inset: 0;
				width: 100%;
				height: 100%;
				border: none;
			}
		}

		.video-info {
			contain: size;
			color: white;
			width: 40%;
			text-align: left;
			padding: 20px 28px;
			max-height: 100%;
			overflow-y: auto;
			overflow-wrap: anywhere;
			overscroll-behavior: contain;
			scrollbar-gutter: stable;

			&::-webkit-scrollbar {
				width: 15px;
			}
			&::-webkit-scrollbar-track {
				background: #fafafa;
			}
			&::-webkit-scrollbar-thumb {
				background: #c1c1c1;
				border: 3px solid #fafafa;
				border-radius: var(--border-radius);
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

	@media (min-width: 769px) and (min-height: 541px) {
		.dialog-content {
			border-radius: 0;

			.video-info {
				font-size: 0.9rem;
				padding: 18px 25px;

				h4 {
					margin: 5px 0 14px;
					padding-bottom: 11px;
				}
			}
		}
	}

	@media (max-width: 768px) and (orientation: portrait) {
		.dialog-wrapper {
			padding-block: 32px;
		}

		.dialog-content {
			flex-direction: column;
			height: auto;
			width: 100%;
			justify-content: flex-start;

			.video-container,
			.video-info {
				width: 100%;
			}

			.video-container {
				aspect-ratio: 16 / 9;
			}

			.video-info {
				contain: none;
				max-height: 50dvh;
				padding: 16px 20px;
			}
		}
	}

	@media (orientation: landscape) and (max-height: 540px) {
		.dialog-wrapper {
			padding: 0;
		}

		.dialog-content {
			width: min(100%, calc(100cqh * 16 / 9 / 0.6));
			height: auto;
		}

		.dialog-content .video-container {
			aspect-ratio: 16 / 9;
		}

		.dialog-content .video-info {
			padding: 12px 16px;
		}
	}
</style>
