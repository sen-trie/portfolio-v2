<script module>
	const audioKey = 'gallery-audio';
	let audio;

	function savedAudio() {
		if (audio) return audio;
		audio = { volume: 1, muted: false };
		try {
			const saved = JSON.parse(localStorage.getItem(audioKey));
			if (Number.isFinite(saved?.volume) && saved.volume >= 0 && saved.volume <= 1) {
				audio = { volume: saved.volume, muted: saved.muted === true };
			}
		} catch {
			// Storage may be unavailable in private browsing.
		}
		return audio;
	}

	function rememberAudio({ volume, muted }) {
		if (audio?.volume === volume && audio.muted === muted) return;
		audio = { volume, muted };
		try {
			localStorage.setItem(audioKey, JSON.stringify(audio));
		} catch {
			// The in-memory preference still survives viewer changes.
		}
	}
</script>

<script>
	import MediaLoader from './MediaLoader.svelte';

	let {
		mobileAv1,
		mobile,
		webm,
		mp4,
		poster,
		active,
		preparing,
		label,
		onBuffered,
		loop = false
	} = $props();
	// Choose once per clip so rotating the device never restarts playback.
	const sources = $derived.by(() => {
		const compact =
			window.matchMedia('(max-width: 768px)').matches || navigator.connection?.saveData;
		const av1 =
			compact &&
			mobileAv1 &&
			document.createElement('video').canPlayType('video/webm; codecs="av01.0.05M.08, opus"');
		return [av1 && mobileAv1, compact && mobile, webm, mp4].filter(Boolean);
	});
	let source = $derived(sources[0]);
	let readySource = $state();
	let showLoader = $state(false);
	$effect(() => {
		if (!active || !source || readySource === source) return;
		const timer = setTimeout(() => (showLoader = true), 300);
		return () => {
			clearTimeout(timer);
			showLoader = false;
		};
	});
	// Avoid building the native toolbar while the first movie is hidden.
	// Keep it mounted across movie changes, including an idle-prepared player.
	let controlsReady = $state(false);
	const failed = $derived(mp4 && !source);

	// canplaythrough can fire with only a fraction of a second buffered.
	// Wait for three seconds of headroom or the end of a short loop.
	function checkBuffer({ currentTarget: video }) {
		if (!video.isConnected || video.readyState < 2) return;
		const { buffered, currentTime, duration } = video;
		for (let i = 0; i < buffered.length; i++) {
			if (
				buffered.start(i) <= currentTime &&
				buffered.end(i) >= Math.min(currentTime + 3, duration)
			) {
				onBuffered();
				break;
			}
		}
	}

	function managePlayback(video) {
		// Removing src alone does not cancel an in-flight media request.
		function release() {
			video.pause();
			video.removeAttribute('src');
			video.load();
		}
		$effect(() => {
			if (!source) {
				controlsReady = true;
				if (video.networkState !== video.NETWORK_EMPTY) release();
			} else if (active) {
				if (!loop) video.volume = savedAudio().volume;
				video.play().catch(() => {
					/* Playback may be superseded by rapid navigation. */
				});
			} else {
				video.pause();
			}
		});
		// Detach the video before clearing its last painted frame.
		return () => queueMicrotask(release);
	}
</script>

<video
	{@attach managePlayback}
	hidden={failed || (source && !active)}
	inert={!active}
	{poster}
	muted={loop || savedAudio().muted}
	onvolumechange={(event) => {
		if (!loop && active) rememberAudio(event.currentTarget);
	}}
	oncanplaythrough={checkBuffer}
	onprogress={checkBuffer}
	onloadstart={() => (readySource = undefined)}
	onloadeddata={(e) => {
		if (e.currentTarget.readyState < 2) return;
		readySource = source;
		controlsReady = !loop;
	}}
	src={source}
	preload={preparing ? 'metadata' : 'auto'}
	{loop}
	controls={!loop && controlsReady}
	class:loading={!source || (!loop && readySource !== source)}
	playsinline
	aria-label={label}
	onerror={(event) => {
		if (event.currentTarget.error && source) source = sources[sources.indexOf(source) + 1];
	}}
></video>
{#if showLoader}
	<MediaLoader />
{/if}
{#if active && failed}
	<p role="alert">
		Unable to play this clip.
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- Vite already resolved the asset URL. -->
		<a download href={mp4}>Download MP4</a>
	</p>
{/if}

<style>
	video {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	video.loading {
		visibility: hidden;
	}
	p {
		position: absolute;
		bottom: 0;
		background: #0f221f;
		padding: 12px;
	}
	a {
		text-decoration: underline;
	}
</style>
