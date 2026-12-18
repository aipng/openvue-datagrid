export type DataGridLocaleCode = 'en' | 'cs' | 'sk'

export type DataGridMessages = {
	empty: string
	range: string
	sortAscending: string
	sortDescending: string
	firstPage: string
	previousPage: string
	nextPage: string
	lastPage: string
	rowsPerPage: string
}

export type DataGridLocale = {
	intl: string
	messages: DataGridMessages
}
