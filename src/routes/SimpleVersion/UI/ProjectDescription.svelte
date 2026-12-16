<script>
	let { text } = $props();
	// Only the two formatting conventions in the project data are markup.
	const parts = $derived(text.split(/(<br\/>|<i>.*?<\/i>)/g));
</script>

{#each parts as part, index (index)}
	{#if part === '<br/>'}
		<br />
	{:else if part.startsWith('<i>')}
		<i>{part.slice(3, -4)}</i>
	{:else}
		{part}
	{/if}
{/each}
