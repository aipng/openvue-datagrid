import cs from './cs'
import en from './en'
import sk from './sk'

import type { DataGridLocale, DataGridLocaleCode, DataGridMessages } from './types'

export const locales: Record<DataGridLocaleCode, DataGridLocale> = { en, cs, sk }

export function resolveLocale(code: DataGridLocaleCode = 'en'): DataGridLocale {
	return locales[code] ?? locales.en
}

export function resolveMessages(
	code: DataGridLocaleCode = 'en',
	overrides: Partial<DataGridMessages> = {},
): DataGridMessages {
	return { ...resolveLocale(code).messages, ...overrides }
}

export function formatMessage(template: string, values: Record<string, string | number>): string {
	return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => String(values[name] ?? placeholder))
}

export function formatDate(input: Date | string | null, intl: string): string {
	if (!input) {
		return ''
	}

	if (typeof input === 'string') {
		const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input)

		if (day) {
			return new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])).toLocaleDateString(intl)
		}
	}

	const date = input instanceof Date ? input : new Date(input)

	return Number.isNaN(date.getTime()) ? String(input) : date.toLocaleDateString(intl)
}

export function formatNumber(value: unknown, intl: string): string {
	return typeof value === 'number' ? value.toLocaleString(intl) : ''
}

export { cs, en, sk }
export type { DataGridLocale, DataGridLocaleCode, DataGridMessages }
