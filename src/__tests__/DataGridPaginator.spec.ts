import { mount } from '@vue/test-utils'
import OpenVue from 'openvue/config'

import DataGridPaginator from '@/components/DataGridPaginator.vue'

vi.stubGlobal(
	'ResizeObserver',
	class {
		observe() {}
		unobserve() {}
		disconnect() {}
	},
)

function mountPaginator(page: number, itemsTotal = 100, pageSize = 10) {
	return mount(DataGridPaginator, {
		props: { cursor: { page, pageSize }, itemsTotal },
		global: { plugins: [OpenVue] },
	})
}

function pageLabels(wrapper: ReturnType<typeof mountPaginator>) {
	return wrapper
		.findAll('button')
		.map((button) => button.text())
		.filter((text) => /^\d+$/.test(text))
}

describe('DataGridPaginator', () => {
	it('shows at most five page numbers around the current page', () => {
		expect(pageLabels(mountPaginator(1))).toEqual(['1', '2', '3', '4', '5'])
		expect(pageLabels(mountPaginator(5))).toEqual(['3', '4', '5', '6', '7'])
		expect(pageLabels(mountPaginator(10))).toEqual(['6', '7', '8', '9', '10'])
	})

	it('shows fewer numbers for a short result', () => {
		expect(pageLabels(mountPaginator(1, 25))).toEqual(['1', '2', '3'])
	})

	it('disables first and previous on the first page, next and last on the last page', () => {
		const first = mountPaginator(1)
		const last = mountPaginator(10)

		expect(first.find('button[title="First page"]').attributes('disabled')).toBeDefined()
		expect(first.find('button[title="Previous page"]').attributes('disabled')).toBeDefined()
		expect(first.find('button[title="Next page"]').attributes('disabled')).toBeUndefined()
		expect(last.find('button[title="Last page"]').attributes('disabled')).toBeDefined()
		expect(last.find('button[title="Next page"]').attributes('disabled')).toBeDefined()
	})

	it('emits the cursor of the clicked page and keeps the page size', async () => {
		const wrapper = mountPaginator(3, 100, 20)

		await wrapper.find('button[title="Last page"]').trigger('click')
		await wrapper.find('button[title="Previous page"]').trigger('click')

		expect(wrapper.emitted('change')).toEqual([[{ page: 5, pageSize: 20 }], [{ page: 2, pageSize: 20 }]])
	})

	it('does not emit when the current page is clicked', async () => {
		const wrapper = mountPaginator(1)

		await wrapper.findAll('button').find((button) => button.text() === '1')!.trigger('click')

		expect(wrapper.emitted('change')).toBeUndefined()
	})

	it('shows the range', () => {
		expect(mountPaginator(2, 35).text()).toContain('11 - 20 of 35')
		expect(mountPaginator(4, 35).text()).toContain('31 - 35 of 35')
	})
})
