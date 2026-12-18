import { formatDate, formatMessage, formatNumber, locales, resolveMessages } from '@/locale'

describe('locale', () => {
	it('ships the same message keys in every language', () => {
		const keys = Object.keys(locales.en.messages).sort()

		expect(Object.keys(locales.cs.messages).sort()).toEqual(keys)
		expect(Object.keys(locales.sk.messages).sort()).toEqual(keys)
	})

	it('has no empty message in any language', () => {
		for (const locale of Object.values(locales)) {
			for (const message of Object.values(locale.messages)) {
				expect(message.trim()).not.toBe('')
			}
		}
	})

	it('resolves messages by locale and lets the host override single strings', () => {
		expect(resolveMessages('cs').firstPage).toBe('První stránka')
		expect(resolveMessages('sk').firstPage).toBe('Prvá stránka')
		expect(resolveMessages('en', { firstPage: 'Start' }).firstPage).toBe('Start')
		expect(resolveMessages('en', { firstPage: 'Start' }).lastPage).toBe('Last page')
	})

	it('falls back to English for an unknown locale', () => {
		expect(resolveMessages('de' as never).empty).toBe('No records found')
	})

	it('fills placeholders and keeps unknown ones', () => {
		expect(formatMessage('{first} - {last} of {total}', { first: 1, last: 10, total: 35 })).toBe('1 - 10 of 35')
		expect(formatMessage('{x}', {})).toBe('{x}')
	})

	it('formats a plain date without a timezone shift', () => {
		expect(formatDate('2026-03-05', 'cs-CZ')).toBe(new Date(2026, 2, 5).toLocaleDateString('cs-CZ'))
		expect(formatDate(null, 'cs-CZ')).toBe('')
		expect(formatDate('not a date', 'cs-CZ')).toBe('not a date')
	})

	it('formats numbers by the locale and ignores non-numbers', () => {
		expect(formatNumber(1234.5, 'en-US')).toBe('1,234.5')
		expect(formatNumber(null, 'cs-CZ')).toBe('')
	})
})
