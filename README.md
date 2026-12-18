# @aipng/openvue-datagrid

Server-side paged and sorted data grid for Vue 3 and [OpenVue](https://github.com/openvue).

- Sorting, paging (above and below the table), typed columns and slots for custom cells.
- Translated to English, Czech and Slovak. Every text can be overridden.
- Ships its own compiled stylesheet; the host application does not need Tailwind.

## Requirements

- Vue 3.5+
- OpenVue 1.2+, with the CSS layer order configured (see below)

Vue and OpenVue are peer dependencies; the host application provides them.

## Installation

```bash
npm install @aipng/openvue-datagrid
```

Import the stylesheet once, for example in `main.ts`:

```ts
import '@aipng/openvue-datagrid/dist/openvue-datagrid.css'
```

The stylesheet declares the cascade layer order `theme, base, openvue, components, utilities`. Configure OpenVue to put its styles into the `openvue` layer, otherwise OpenVue's own button styles can override the grid:

```ts
theme: {
	options: {
		cssLayer: {
			name: 'openvue',
			order: 'theme, base, openvue, components, utilities',
		},
	},
}
```

## Usage

```vue
<template>
	<DataGrid
		:headers="headers"
		:result="result"
		:cursor="cursor"
		:sort-by="sortBy"
		locale="cs"
		@on-cursor-change="cursor = $event"
		@on-sort-change="sortBy = $event"
	>
		<template #col-name="{ item }">
			<RouterLink :to="{ name: 'detail', params: { id: item.id } }">{{ item.name }}</RouterLink>
		</template>
	</DataGrid>
</template>

<script setup lang="ts">
	import { ref } from 'vue'
	import { DataGrid, type CursorPosition, type DataGridHeader, type SortItem } from '@aipng/openvue-datagrid'

	type Row = { id: number; name: string; amount: number }

	const headers: DataGridHeader<Row>[] = [
		{ key: 'id', title: '#', align: 'center' },
		{ key: 'name', title: 'Name' },
		{ key: 'amount', title: 'Amount', type: 'number', align: 'end', sortable: false },
	]

	const cursor = ref<CursorPosition>({ page: 1, pageSize: 10 })
	const sortBy = ref<SortItem>({ sort: 'id', order: 'desc' })
	const result = ref<{ itemsTotal: number; items: Row[] }>({ itemsTotal: 0, items: [] })
</script>
```

The grid does not load or sort data. It shows `result`, and reports a page, page size or sort change through `onCursorChange` and `onSortChange`; the host loads the new page. Items need a numeric `id`. The paginator is hidden for 5 records or fewer.

### Props

| Prop        | Type                                         | Default         | Meaning                                                |
| ----------- | -------------------------------------------- | --------------- | ------------------------------------------------------ |
| `headers`   | `DataGridHeader<T>[]`                        | required        | Columns                                                |
| `result`    | `{ itemsTotal: number; items: T[] }`         | required        | The current page and the total count                   |
| `cursor`    | `{ page: number; pageSize: number }`         | required        | Current page, counted from 1                           |
| `sortBy`    | `{ sort: string; order: 'asc' \| 'desc' }`   | required        | Current sort                                           |
| `rowClass`  | `(item: T) => string \| undefined`           |                 | CSS class of a row                                     |
| `pageSizes` | `number[]`                                   | `[10, 20, 50]`  | Options of the page size select                        |
| `locale`    | `'en' \| 'cs' \| 'sk'`                       | `'en'`          | Language of the texts, dates and numbers               |
| `messages`  | `Partial<DataGridMessages>`                  | `{}`            | Overrides of single texts                              |

### Columns

| Field      | Meaning                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------ |
| `key`      | Item property to show; also the sort key sent to the host                                                    |
| `title`    | Header text                                                                                                  |
| `align`    | `start` (default), `center` or `end`; the `id` column is centered                                            |
| `sortable` | `false` turns sorting off for the column                                                                     |
| `width`    | CSS width of the column, for example `12rem`                                                                 |
| `type`     | `text` (default), `number`, `boolean`, `date`, `url`, `email` or `array`                                     |
| `value`    | `(item) => string \| null`; its result is shown instead of the property                                      |

The slot `col-<key>` replaces the content of a cell and receives the `item`.

### Translations

`locale` selects the texts, and also the format of dates and numbers (`en-US`, `cs-CZ`, `sk-SK`). Override single texts with `messages`:

```vue
<DataGrid locale="en" :messages="{ empty: 'Nothing here', range: '{first}-{last} / {total}' }" ... />
```

| Key              | English                | Placeholders              |
| ---------------- | ---------------------- | ------------------------- |
| `empty`          | No records found       |                           |
| `range`          | {first} - {last} of {total} | `first`, `last`, `total` |
| `sortAscending`  | Sort A-Z               |                           |
| `sortDescending` | Sort Z-A               |                           |
| `firstPage`      | First page             |                           |
| `previousPage`   | Previous page          |                           |
| `nextPage`       | Next page              |                           |
| `lastPage`       | Last page              |                           |
| `rowsPerPage`    | Rows per page          |                           |

To add a language, pass the texts of your own as `messages`. The package exports the `en`, `cs` and `sk` objects and `locales`, so you can start from a copy of one.

## Development

```bash
bun install
bun run ci      # format check, type-check, tests, build
```

Releases: `bun run release` on `master` bumps the version and writes `CHANGELOG.md`; pushing the `v*` tag publishes to npm through GitHub Actions.
