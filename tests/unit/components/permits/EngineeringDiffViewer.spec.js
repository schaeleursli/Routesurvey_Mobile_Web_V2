import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { fastApiFetch } from '@/utils/fastApiClient';
import EngineeringDiffViewer from '@/components/permits/EngineeringDiffViewer.vue';

vi.mock('@/utils/fastApiClient', () => ({ fastApiFetch: vi.fn() }));

const original = { width_m: 5.5, height_m: 5.8, length_m: 44, gross_kg: 200000 };
const outputs = { transport: { overall: { ...original, width_m: 5.893, length_m: 45.11 } } };
const response = () => ({ ok: true, json: async () => ({ outputs }) });

function render(source = 'ENGINEERING', request = vi.fn().mockResolvedValue(response())) {
    fastApiFetch.mockImplementation(request);
    const currentData = { transport: { overall: { ...original, _meta: { source } } } };
    return mount(EngineeringDiffViewer, { props: { currentData, caseId: 'case-1', calcJobId: 'engjob-123' } });
}

describe('EngineeringDiffViewer', () => {
    afterEach(() => fastApiFetch.mockReset());

    it('loads the selected job and compares both columns', async () => {
        const wrapper = render();
        await wrapper.vm.$nextTick();
        expect(wrapper.find('.loading-state').exists()).toBe(true);
        await flushPromises();
        expect(fastApiFetch).toHaveBeenCalledWith('/api/v1/calc-jobs/engjob-123');
        expect(wrapper.get('th.col-current').text()).toContain('Current');
        expect(wrapper.get('th.col-latest').text()).toContain('Latest Engineering');
        expect(wrapper.findAll('tbody tr')).toHaveLength(4);
        expect(wrapper.findAll('.value-changed')).toHaveLength(2);
        expect(wrapper.get('td.col-current').text()).toContain('5.5');
        expect(wrapper.get('td.col-latest').text()).toContain('5.893');
    });

    it('preselects only changed fields and sends only the remaining selection', async () => {
        const wrapper = render();
        await flushPromises();
        const boxes = wrapper.findAll('tbody input[type=checkbox]');
        expect(boxes.filter(box => box.element.checked)).toHaveLength(2);
        await boxes[0].setValue(false);
        await wrapper.get('.btn-primary').trigger('click');
        expect(wrapper.emitted('sync')).toEqual([[{
            fields: ['transport.overall.length_m'], updates: { transport: { overall: { length_m: 45.11 } } },
        }]]);
        expect(wrapper.emitted('close')).toHaveLength(1);
    });

    it('protects manual overrides until explicitly selected and then shows a warning', async () => {
        const wrapper = render('MANUAL');
        await flushPromises();
        expect(wrapper.findAll('.status-override')).toHaveLength(2);
        expect(wrapper.get('.btn-primary').element.disabled).toBe(true);
        expect(wrapper.findAll('tbody input:checked')).toHaveLength(0);
        await wrapper.get('tbody input').setValue(true);
        expect(wrapper.get('.override-warning').text()).toMatch(/manual/i);
        expect(wrapper.get('.btn-primary').element.disabled).toBe(false);
    });

    it('recovers from a failed calculation lookup on retry', async () => {
        const request = vi.fn().mockResolvedValueOnce({ ok: false }).mockResolvedValue(response());
        const wrapper = render('ENGINEERING', request);
        await flushPromises();
        expect(wrapper.get('.error-state').text()).toContain('Failed to load');
        await wrapper.get('.error-state button').trigger('click');
        await flushPromises();
        expect(wrapper.get('.diff-table').exists()).toBe(true);
        expect(request).toHaveBeenCalledTimes(2);
    });

    it.each(['.modal-overlay', '.btn-close', '.modal-footer .btn-secondary'])(
        'closes without syncing via %s', async selector => {
            const wrapper = render();
            await flushPromises();
            await wrapper.get(selector).trigger('click');
            expect(wrapper.emitted('close')).toHaveLength(1);
            expect(wrapper.emitted('sync')).toBeUndefined();
        });
});
