export type DataGridColumnType = 'text' | 'number' | 'boolean' | 'date' | 'url' | 'array' | 'email'

export type DataGridHeader<T = unknown> = {
	key: string
	title: string
	align?: 'start' | 'center' | 'end'
	sortable?: boolean
	type?: DataGridColumnType
	value?: (item: T) => string | null
	width?: string
}

export type SortItem = {
	sort: string
	order: 'asc' | 'desc'
}

export type CursorPosition = {
	page: number
	pageSize: number
}
