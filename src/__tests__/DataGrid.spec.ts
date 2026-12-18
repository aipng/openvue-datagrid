import { mount } from '@vue/test-utils'
import OpenVue from 'openvue/config'

import DataGrid from '@/components/DataGrid.vue'
import type { DataGridHeader } from '@/types'

vi.stubGlobal(
	'ResizeObserver',
	class {
		observe() {}
		unobserve() {}
		disconnect() {}
	},
)

type Row = { id: number; name: string; web: string; tags: string[]; amount: number }

const headers: DataGridHeader[] = [
	{ key: 'id', title: '#' },
	{ key: 'name', title: 'Name' },
	{ key: 'web', title: 'Web', type: 'url' },
	{ key: 'tags', title: 'Tags', type: 'array', sortable: false },
	{ key: 'amount', title: 'Amount', type: 'number' },
]

function rows(count: number): Row[] {
	return Array.from({ length: count }, (_, index) => ({
		id: index + 1,
		name: `Row ${index + 1}`,
		web: 'https://example.com',
		tags: ['a', 'b'],
		amount: 1500,
	}))
}

function mountGrid(props: Record<string, unknown> = {}, total = 3) {
	return mount(DataGrid, {
		props: {
			headers,
			result: { itemsTotal: total, items: rows(Math.min(total, 10)) },
			cursor: { page: 1, pageSize: 10 },
			sortBy: { sort: 'id', order: 'desc' },
			...props,
		},
		global: { plugins: [OpenVue] },
	})
}

describe('DataGrid', () => {
	it('renders the rows and the typed cells', () => {
		const wrapper = mountGrid()

		expect(wrapper.findAll('tbody tr')).toHaveLength(3)
		expect(wrapper.find('tbody a').attributes('href')).toBe('https://example.com')
		expect(wrapper.find('tbody a').attributes('target')).toBe('_blank')
		expect(wrapper.findAll('tbody tr')[0].findAll('td')[3].findAll('div')).toHaveLength(2)
		expect(wrapper.findAll('tbody tr')[0].findAll('td')[4].text()).toBe('1,500')
	})

	it('shows the empty message in the chosen language', () => {
		const items = { itemsTotal: 0, items: [] }

		expect(mountGrid({ result: items }).text()).toContain('No records found')
		expect(mountGrid({ result: items, locale: 'cs' }).text()).toContain('Nebyly nalezeny žádné záznamy')
		expect(mountGrid({ result: items, locale: 'sk' }).text()).toContain('Nenašli sa žiadne záznamy')
	})

	it('lets the host override a message', () => {
		const wrapper = mountGrid({ result: { itemsTotal: 0, items: [] }, messages: { empty: 'Nothing here' } })

		expect(wrapper.text()).toContain('Nothing here')
	})

	it('formats numbers by the locale', () => {
		expect(mountGrid({ locale: 'cs' }).findAll('tbody tr')[0].findAll('td')[4].text()).toMatch(/^1\s500$/)
	})

	it('toggles the sort order and ignores unsortable columns', async () => {
		const wrapper = mountGrid({ sortBy: { sort: 'name', order: 'asc' } })
		const headerCells = wrapper.findAll('thead th > div')

		await headerCells[1].trigger('click')
		await headerCells[0].trigger('click')
		await headerCells[3].trigger('click')

		expect(wrapper.emitted('onSortChange')).toEqual([
			[{ sort: 'name', order: 'desc' }],
			[{ sort: 'id', order: 'asc' }],
		])
	})

	it('hides the paginator for a short result and shows it twice for a long one', () => {
		expect(mountGrid().text()).not.toContain('of 3')
		expect(mountGrid({}, 35).text().match(/1 - 10 of 35/g)).toHaveLength(2)
		expect(mountGrid({ locale: 'cs' }, 35).text()).toContain('1 - 10 z 35')
	})

	it('emits the new cursor from the paginator', async () => {
		const wrapper = mountGrid({}, 35)

		await wrapper.find('button[title="Next page"]').trigger('click')

		expect(wrapper.emitted('onCursorChange')).toEqual([[{ page: 2, pageSize: 10 }]])
	})

	it('translates the paginator buttons', () => {
		const wrapper = mountGrid({ locale: 'sk' }, 35)

		expect(wrapper.find('button[title="Nasledujúca stránka"]').exists()).toBe(true)
	})
})
