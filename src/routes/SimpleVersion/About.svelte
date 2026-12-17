<script>
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { getContext, onDestroy } from 'svelte';
	import { fly, fade } from 'svelte/transition';

	const images = getContext('images');
	const svgImages = getContext('svg');

	let nearTop = $state(false);
	function observeTop(node) {
		const observer = new IntersectionObserver(([entry]) => {
			nearTop = entry.isIntersecting;
		});
		observer.observe(node);
		return () => observer.disconnect();
	}

	const socials = {
		github: 'https://github.com/sen-trie',
		youtube: 'https://www.youtube.com/@sen-trie',
		reddit: 'https://www.reddit.com/u/IAM_Sentry'
	};

	const discordUsername = '.sentrie';
	let showCopied = $state(false);
	let copyTimer;
	onDestroy(() => clearTimeout(copyTimer));

	async function copyText(textCopy) {
		try {
			await navigator.clipboard.writeText(textCopy);
			showCopied = true;
			clearTimeout(copyTimer);

			copyTimer = setTimeout(() => {
				showCopied = false;
			}, 2000);
		} catch (err) {
			console.error('Failed to copy:', err);
		}
	}
</script>

<div class="top-marker" aria-hidden="true" {@attach observeTop}></div>

<div class="flexbox about-block content-block">
	<div class="flexbox profile-blurb">
		<enhanced:img src={images['light_dev.jpg'].default} alt="dev profile" fetchpriority="high" />
		<h2>@sentrie</h2>
		<enhanced:img src={images['light_art.jpg'].default} alt="art profile" />
	</div>
	<div class="text-block flyIn" style:--delay="100ms">
		<h2>About Me</h2>
		<p>
			I'm a <strong>frontend web developer</strong> and <strong>3D character animator</strong>. I
			enjoy building clean, intuitive interfaces and telling stories through movement. Some of my
			favourite projects bring the two together, from interactive 3D cafés to tools that help
			animators work together.
		</p>
	</div>
	<div class="social-block">
		<p><i>Based in Singapore <span class="flag">🇸🇬</span></i></p>
		<div class="flexbox social-links">
			{#each Object.entries(socials) as [name, url] (name)}
				<a href={url} target="_blank" aria-label={name} rel="external noopener noreferrer">
					<img class="social-link" src={svgImages[`${name}.svg`]} alt="{name} logo" />
				</a>
			{/each}
			<button onclick={() => copyText(discordUsername)} aria-label="copy discord username">
				<img class="social-link" src={svgImages[`discord.svg`]} alt="discord logo" />
			</button>
		</div>
		{#if showCopied}
			<div transition:fly={{ duration: 300, y: -10 }} class="copied-notification">
				Copied <i>@{discordUsername}</i> to clipboard!
			</div>
		{/if}
		<div class="flexbox social-links">
			<a
				href="mailto:backupsentrie@gmail.com"
				target="_blank"
				aria-label="Email Sentrie"
				rel="external noopener noreferrer"
			>
				<img class="social-link" src={svgImages[`gmail.svg`]} alt="gmail logo" />
			</a>
			<p>backupsentrie@gmail</p>
		</div>
	</div>

	{#if nearTop}
		<div transition:fade={{ duration: 300 }} class="scroll-container flexbox">
			<h4 class="scroll-down">Scroll Down</h4>
			<ChevronDown aria-hidden="true" />
		</div>
	{/if}
</div>

<style lang="scss">
	.top-marker {
		position: absolute;
		inset: 0 auto auto 0;
		width: 1px;
		height: 100px;
		pointer-events: none;
	}

	.flag {
		font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
	}

	.profile-blurb {
		margin-top: auto;
		height: 80px;
		max-height: 8dvh;
		width: fit-content;
		gap: 20px;
		border: 2px solid rgba(0, 0, 0, 0.3);
		background-color: hsla(0, 0%, 98%, 1);
		border-radius: var(--border-radius);
		overflow: hidden;

		picture,
		img {
			height: 100%;
			width: auto;
			aspect-ratio: 1;
			object-fit: contain;
		}

		picture {
			background-color: #333;
			box-sizing: content-box;

			&:first-of-type {
				border-right: 4px solid wheat;
			}

			&:last-of-type {
				border-left: 4px solid wheat;
			}
		}
	}

	h2 {
		width: 100%;
		text-align: left;
	}

	.text-block {
		width: min(100%, 720px);
		padding: 28px;
		margin-top: 40px;
		background-color: #f7f7f7;
		border-radius: var(--border-radius);
		border: 2px solid rgba(0, 0, 0, 0.2);

		h2 {
			margin-bottom: 12px;
		}
	}

	.about-block {
		flex-direction: column;
		min-height: 100dvh;
		padding-block: 32px 116px;
	}

	.text-block p {
		margin-top: 4px;
		font-size: 18px;
		line-height: 1.7;
	}

	.social-block {
		position: relative;
		display: grid;
		grid-template-columns: 1fr 1fr 1fr;
		width: 100%;
		margin-top: auto;
		padding-top: 40px;
		gap: 8px;
		align-items: center;

		> .social-links:nth-child(2) {
			justify-self: center;
		}

		> .social-links:last-child {
			justify-self: end;
		}
	}

	.social-links {
		position: relative;
		width: fit-content;
		background-color: #f5f0e8;
		border: 2px solid rgba(0, 0, 0, 0.3);
		border-radius: var(--border-radius);
		gap: 8px;
		padding: 4px;

		a,
		button {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			background: none;
			border: none;
			padding: 0;
			cursor: pointer;
		}

		.social-link {
			aspect-ratio: 1;
			height: 44px;
			background-color: wheat;
			padding: 8px;
			border-radius: var(--border-radius);
			display: block;
			transition: transform 0.3s ease-in-out;

			&:hover {
				transform: scale(1.1);
			}
		}

		p {
			font-size: 14px;
			margin-right: 8px;
			font-weight: 600;
		}
	}

	.copied-notification {
		position: absolute;
		bottom: calc(100% - 32px);
		left: 50%;
		transform: translateX(-50%);
		background-color: #333;
		color: white;
		padding: 12px 24px;
		border-radius: 8px;
		font-size: 14px;
		white-space: nowrap;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
	}

	.scroll-container {
		position: absolute;
		bottom: 38px;
		gap: 4px;
		display: flex;
		flex-direction: column;
		color: rgba(0, 0, 0, 0.7);

		:global(svg) {
			width: 24px;
			height: 24px;
			animation-name: floating;
			animation-duration: 2s;
			animation-iteration-count: infinite;
			animation-timing-function: ease-in-out;
		}
	}

	@keyframes floating {
		0% {
			transform: translate(0);
		}
		50% {
			transform: translateY(8px);
		}
		100% {
			transform: translate(0);
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.flyIn {
			--delay: 0s;
			transition-property: opacity, transform;
			transition-duration: 0.5s;
			transition-timing-function: ease-in-out;
			opacity: 1;
			transform: translateY(0);
			transition-delay: var(--delay, 0s);

			@starting-style {
				opacity: 0;
				transform: translateY(8px);
			}
		}
	}

	@media (max-width: 768px), (max-height: 540px) {
		.about-block {
			justify-content: center;
			padding-block: 24px 72px;
		}

		.profile-blurb {
			margin-top: 0;
			height: 60px;
			max-width: 100dvw;
			gap: 12px;
		}

		.text-block {
			margin-top: 24px;
			padding: 20px 16px;
			p {
				line-height: 1.6;
				font-size: 15px;
			}
		}

		.social-block {
			margin-top: 0;
			padding-top: 24px;
			max-width: 720px;
			gap: 12px;

			i {
				font-size: 13px;
			}
		}

		.social-links {
			gap: 4px;

			.social-link {
				width: 40px;
				height: 40px;
			}

			p {
				display: none;
			}
		}

		.copied-notification {
			bottom: calc(100% - 16px);
		}

		.scroll-container :global(svg) {
			width: 16px;
			height: 16px;
		}

		.scroll-down {
			display: none;
		}
	}
	@media (max-width: 540px) {
		.social-block {
			grid-template-columns: auto auto;
			justify-content: center;
			gap: 8px;

			> p {
				grid-column: 1 / -1;
				text-align: center;
			}
		}
	}
</style>
