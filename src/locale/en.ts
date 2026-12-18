import type { DataGridLocale } from './types'

export default {
	intl: 'en-US',
	messages: {
		empty: 'No records found',
		range: '{first} - {last} of {total}',
		sortAscending: 'Sort A-Z',
		sortDescending: 'Sort Z-A',
		firstPage: 'First page',
		previousPage: 'Previous page',
		nextPage: 'Next page',
		lastPage: 'Last page',
		rowsPerPage: 'Rows per page',
	},
} satisfies DataGridLocale
