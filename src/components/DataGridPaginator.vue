<template>
	<div class="mx-auto items-center justify-between text-center md:flex lg:w-2/3">
		<div class="my-4 md:my-0">
			<strong>{{ rangeText }}</strong>
		</div>

		<div class="my-2 md:my-0">
			<ButtonGroup>
				<Button
					variant="outlined"
					severity="secondary"
					class="size-10!"
					:disabled="cursor.page === 1"
					:title="text.firstPage"
					:aria-label="text.firstPage"
					@click="goToPage(1)"
				>
					<template #icon="{ class: iconClass }">
						<AppIcon
							:path="mdiPageFirst"
							:class="iconClass"
						/>
					</template>
				</Button>

				<Button
					variant="outlined"
					severity="secondary"
					class="size-10!"
					:disabled="cursor.page === 1"
					:title="text.previousPage"
					:aria-label="text.previousPage"
					@click="goToPage(cursor.page - 1)"
				>
					<template #icon="{ class: iconClass }">
						<AppIcon
							:path="mdiChevronLeft"
							:class="iconClass"
						/>
					</template>
				</Button>

				<Button
					v-for="pageNumber in pageSteps"
					:key="pageNumber"
					variant="outlined"
					severity="secondary"
					:label="String(pageNumber)"
					:class="[
						'size-10! text-sm',
						pageNumber === cursor.page && 'bg-gray-500! font-bold! text-white!',
					]"
					@click="goToPage(pageNumber)"
				/>

				<Button
					variant="outlined"
					severity="secondary"
					class="size-10!"
					:disabled="cursor.page === totalPages"
					:title="text.nextPage"
					:aria-label="text.nextPage"
					@click="goToPage(cursor.page + 1)"
				>
					<template #icon="{ class: iconClass }">
						<AppIcon
							:path="mdiChevronRight"
							:class="iconClass"
						/>
					</template>
				</Button>

				<Button
					variant="outlined"
					severity="secondary"
					class="size-10!"
					:disabled="cursor.page === totalPages"
					:title="text.lastPage"
					:aria-label="text.lastPage"
					@click="goToPage(totalPages)"
				>
					<template #icon="{ class: iconClass }">
						<AppIcon
							:path="mdiPageLast"
							:class="iconClass"
						/>
					</template>
				</Button>
			</ButtonGroup>
		</div>

		<div class="pb-2 text-center md:pb-0">
			<Select
				v-model="itemsPerPage"
				:options="pageSizes"
				size="small"
				class="w-24"
				:aria-label="text.rowsPerPage"
			/>
		</div>
	</div>
</template>

<script setup lang="ts">
	import Button from 'openvue/button'
	import ButtonGroup from 'openvue/buttongroup'
	import Select from 'openvue/select'
	import AppIcon from '@/components/AppIcon.vue'
	import { computed } from 'vue'
	import { mdiChevronLeft, mdiChevronRight, mdiPageFirst, mdiPageLast } from '@mdi/js'

	import type { CursorPosition } from '@/types'
	import type { DataGridLocaleCode, DataGridMessages } from '@/locale/types'

	import { formatMessage, resolveMessages } from '@/locale'

	const MAX_VISIBLE_PAGES = 5
	const PAGE_SIBLINGS = 2

	const props = withDefaults(
		defineProps<{
			cursor: CursorPosition
			itemsTotal: number
			pageSizes?: number[]
			locale?: DataGridLocaleCode
			messages?: Partial<DataGridMessages>
		}>(),
		{ pageSizes: () => [10, 20, 50], locale: 'en', messages: () => ({}) },
	)

	const emit = defineEmits<{
		change: [cursor: CursorPosition]
	}>()

	const text = computed(() => resolveMessages(props.locale, props.messages))

	const totalPages = computed(() => Math.max(1, Math.ceil(props.itemsTotal / props.cursor.pageSize)))
	const firstOnPage = computed(() => Math.max(1, (props.cursor.page - 1) * props.cursor.pageSize + 1))
	const lastOnPage = computed(() => Math.min(props.cursor.page * props.cursor.pageSize, props.itemsTotal))

	const rangeText = computed(() =>
		formatMessage(text.value.range, {
			first: firstOnPage.value,
			last: lastOnPage.value,
			total: props.itemsTotal,
		})
	)

	const itemsPerPage = computed({
		get: () => props.cursor.pageSize,
		set: (pageSize: number) => emit('change', { page: 1, pageSize }),
	})

	const pageSteps = computed(() => {
		const page = props.cursor.page
		let startPage = Math.max(1, page - PAGE_SIBLINGS)
		let endPage = Math.min(totalPages.value, page + PAGE_SIBLINGS)

		if (page - PAGE_SIBLINGS < 1) {
			endPage = Math.min(totalPages.value, endPage + (PAGE_SIBLINGS - page + 1))
		}

		if (page + PAGE_SIBLINGS > totalPages.value) {
			startPage = Math.max(1, startPage - (page + PAGE_SIBLINGS - totalPages.value))
		}

		if (endPage - startPage + 1 > MAX_VISIBLE_PAGES) {
			if (page - startPage < endPage - page) {
				endPage = startPage + MAX_VISIBLE_PAGES - 1
			} else {
				startPage = endPage - MAX_VISIBLE_PAGES + 1
			}
		}

		return Array.from({ length: endPage - startPage + 1 }, (_, index) => startPage + index)
	})

	function goToPage(page: number) {
		if (page !== props.cursor.page) {
			emit('change', { page, pageSize: props.cursor.pageSize })
		}
	}
</script>
