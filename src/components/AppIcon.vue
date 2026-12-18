<template>
	<svg
		viewBox="0 0 24 24"
		width="1.25em"
		height="1.25em"
		fill="currentColor"
		class="shrink-0"
		aria-hidden="true"
	>
		<path :d="path" />
	</svg>
</template>

<script setup lang="ts">
	defineProps<{
		path: string
	}>()
</script>
