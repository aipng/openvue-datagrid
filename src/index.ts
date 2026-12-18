import '@/assets/datagrid.css'

import DataGrid from '@/components/DataGrid.vue'
import DataGridPaginator from '@/components/DataGridPaginator.vue'

import { cs, en, locales, resolveMessages, sk } from '@/locale'

import type { CursorPosition, DataGridColumnType, DataGridHeader, SortItem } from '@/types'
import type { DataGridLocale, DataGridLocaleCode, DataGridMessages } from '@/locale/types'

export { cs, DataGrid, DataGridPaginator, en, locales, resolveMessages, sk }

export type {
	CursorPosition,
	DataGridColumnType,
	DataGridHeader,
	DataGridLocale,
	DataGridLocaleCode,
	DataGridMessages,
	SortItem,
}

export default DataGrid
