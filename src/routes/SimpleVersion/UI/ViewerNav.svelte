<script>
	let { step } = $props();
</script>

<div class="dialog-next">
	<button onclick={() => step(-1)} class="click-button">Previous</button>
	<button onclick={() => step(1)} class="click-button">Next</button>
</div>

<style>
	.dialog-next {
		display: flex;
		justify-content: center;
		gap: clamp(16px, 5vw, 64px);
	}
	button {
		background: #104e3a;
		transition: none;
		color: white;
		padding: 12px clamp(24px, 4vw, 40px);
	}
	button:active,
	button:focus-visible {
		color: #104e3a;
		background: white;
	}
	@media (hover: hover) {
		button:hover {
			color: #104e3a;
			background: white;
		}
	}
</style>
