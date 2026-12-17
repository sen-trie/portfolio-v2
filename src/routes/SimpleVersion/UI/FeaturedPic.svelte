<script>
	import Clapperboard from '@lucide/svelte/icons/clapperboard';
	let { img, sizes, priority, preview, title, onclick } = $props();
</script>

<button disabled={preview} {onclick} aria-label={`Watch ${title}`}>
	<enhanced:img
		src={img}
		{sizes}
		alt=""
		loading={preview ? 'lazy' : 'eager'}
		fetchpriority={priority ? 'high' : 'auto'}
		decoding="async"
	/>
	<span>
		<Clapperboard strokeWidth={1.4} size={20} aria-hidden="true" />
		{title}
	</span>
</button>

<style>
	button {
		-webkit-tap-highlight-color: transparent;
		grid-column: span 2;
		position: relative;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		clip-path: inset(0 round var(--border-radius));
		border: 2px solid rgba(255, 255, 255, 0.2);
		background: #0f221f;
		border-radius: var(--border-radius);
		text-align: left;
	}

	button:nth-child(-n + 2) {
		grid-column: span 3;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	span {
		position: absolute;
		inset: auto 0 0;
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 36px 14px 12px;
		background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));
		font-family: var(--art-title-font);
		font-size: 16px;
		font-weight: 700;
	}

	span :global(svg) {
		flex: none;
		color: #eed695;
	}

	button:hover span,
	button:focus-visible span {
		color: #eed695;
	}

	@media (max-width: 768px) {
		button {
			grid-column: span 3;
		}
		button:first-child {
			grid-column: span 6;
		}
		span {
			font-size: 13px;
			padding: 20px 8px 8px;
			gap: 5px;
			line-height: 1.2;
		}
	}
</style>
