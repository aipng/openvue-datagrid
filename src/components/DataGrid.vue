<template>
	<div>
		<DataGridPaginator
			v-if="result.itemsTotal > 5"
			:cursor="cursor"
			:items-total="result.itemsTotal"
			:page-sizes="pageSizes"
			:locale="locale"
			:messages="messages"
			class="mb-4"
			@change="emit('onCursorChange', $event)"
		/>

		<div class="overflow-x-auto border border-black/12 bg-white">
			<table class="w-full border-collapse text-start">
				<thead>
					<tr>
						<th
							v-for="header in headers"
							:key="header.key"
							:style="{ width: header.width }"
							class="border-r border-b border-black/12 bg-black/4 p-0 font-bold last:border-r-0"
						>
							<div
								:class="[
									'group flex items-center gap-2 p-2',
									alignment(header).header,
									isSortable(header) && 'cursor-pointer select-none',
								]"
								@click="changeSort(header)"
							>
								<span>{{ header.title }}</span>

								<span
									v-if="isSortable(header)"
									class="flex"
								>
									<AppIcon
										v-if="sortBy.sort === header.key && sortBy.order === 'desc'"
										:path="mdiOrderAlphabeticalDescending"
										class="text-black/60"
										:title="text.sortDescending"
									/>

									<AppIcon
										v-else
										:path="mdiOrderAlphabeticalAscending"
										:class="[
											'text-black/60',
											sortBy.sort !== header.key && 'opacity-30 group-hover:opacity-100',
										]"
										:title="text.sortAscending"
									/>
								</span>
							</div>
						</th>
					</tr>
				</thead>

				<tbody>
					<tr
						v-for="item in result.items"
						:key="item.id"
						:class="['hover:bg-black/8', rowClass?.(item)]"
					>
						<td
							v-for="header in headers"
							:key="header.key"
							:class="[
								'border-r border-b border-black/12 p-2 last:border-r-0 [&_a]:no-underline',
								alignment(header).body,
							]"
						>
							<slot
								:name="`col-${header.key}`"
								:item="item"
							>
								<template v-if="header.value">
									{{ header.value(item) }}
								</template>

								<Checkbox
									v-else-if="header.type === 'boolean'"
									:model-value="Boolean(cellValue(item, header))"
									binary
									readonly
								/>

								<span
									v-else-if="header.type === 'date'"
									class="whitespace-nowrap"
								>
									{{ formatDate(cellValue(item, header) as string | null, intl) }}
								</span>

								<template v-else-if="header.type === 'number'">
									{{ formatNumber(cellValue(item, header), intl) }}
								</template>

								<a
									v-else-if="header.type === 'url' && cellValue(item, header)"
									:href="String(cellValue(item, header))"
									target="_blank"
									rel="noopener noreferrer"
								>
									{{ cellValue(item, header) }}
								</a>

								<a
									v-else-if="header.type === 'email' && cellValue(item, header)"
									:href="`mailto:${cellValue(item, header)}`"
								>
									{{ cellValue(item, header) }}
								</a>

								<template v-else-if="header.type === 'array'">
									<div
										v-for="(entry, index) in arrayValue(item, header)"
										:key="index"
										class="whitespace-nowrap"
									>
										{{ entry }}
									</div>
								</template>

								<template v-else-if="header.type !== 'url' && header.type !== 'email'">
									{{ cellValue(item, header) }}
								</template>
							</slot>
						</td>
					</tr>

					<tr v-if="result.items.length === 0">
						<td
							:colspan="headers.length"
							class="p-4 text-center"
						>
							{{ text.empty }}
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<DataGridPaginator
			v-if="result.itemsTotal > 5"
			:cursor="cursor"
			:items-total="result.itemsTotal"
			:page-sizes="pageSizes"
			:locale="locale"
			:messages="messages"
			class="mt-5"
			@change="emit('onCursorChange', $event)"
		/>
	</div>
</template>

<script setup lang="ts" generic="T extends { id: number }">
	import Checkbox from 'openvue/checkbox'
	import { computed } from 'vue'
	import AppIcon from '@/components/AppIcon.vue'
	import DataGridPaginator from '@/components/DataGridPaginator.vue'
	import { mdiOrderAlphabeticalAscending, mdiOrderAlphabeticalDescending } from '@mdi/js'

	import type { CursorPosition, DataGridHeader, SortItem } from '@/types'
	import type { DataGridLocaleCode, DataGridMessages } from '@/locale/types'

	import { formatDate, formatNumber, resolveLocale, resolveMessages } from '@/locale'

	const props = withDefaults(
		defineProps<{
			headers: DataGridHeader<T>[]
			result: { itemsTotal: number; items: T[] }
			cursor: CursorPosition
			sortBy: SortItem
			rowClass?: (item: T) => string | undefined
			pageSizes?: number[]
			locale?: DataGridLocaleCode
			messages?: Partial<DataGridMessages>
		}>(),
		{ pageSizes: () => [10, 20, 50], locale: 'en', messages: () => ({}) },
	)

	const emit = defineEmits<{
		onCursorChange: [position: CursorPosition]
		onSortChange: [item: SortItem]
	}>()

	defineSlots<Record<string, (slotProps: { item: T }) => unknown>>()

	const text = computed(() => resolveMessages(props.locale, props.messages))
	const intl = computed(() => resolveLocale(props.locale).intl)

	function cellValue(item: T, header: DataGridHeader<T>) {
		return item[header.key as keyof T]
	}

	function arrayValue(item: T, header: DataGridHeader<T>) {
		const value = cellValue(item, header)

		return Array.isArray(value) ? value : []
	}

	function isSortable(header: DataGridHeader<T>) {
		return header.sortable !== false
	}

	function alignment(header: DataGridHeader<T>) {
		if (header.align === 'end') {
			return { header: 'justify-end', body: 'text-end' }
		}

		if (header.align === 'center' || header.key === 'id') {
			return { header: 'justify-center', body: 'text-center' }
		}

		return { header: 'justify-between', body: '' }
	}

	function changeSort(header: DataGridHeader<T>) {
		if (!isSortable(header)) {
			return
		}

		const sortedAsc = props.sortBy.sort === header.key && props.sortBy.order === 'asc'

		emit('onSortChange', {
			sort: header.key,
			order: sortedAsc ? 'desc' : 'asc',
		})
	}
</script>
