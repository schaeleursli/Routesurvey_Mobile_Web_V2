import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import EngineeringSummaryBlock from '@/components/permits/blocks/EngineeringSummaryBlock.vue';

const updatedAt = '2026-01-27T09:00:00Z';
const meta = { source: 'ENGINEERING', sourceRef: { calcJobId: 'engjob-123' }, updatedAt };
function render(_meta = meta, groups = []) {
    const transport = { overall: { _meta, width_m: 3, gross_kg: 100 }, axleConfig: { groups } };
    return mount(EngineeringSummaryBlock, { props: { payload: { transport } } });
}

describe('EngineeringSummaryBlock', () => {
    afterEach(() => vi.useRealTimers());
    it.each([null, { source: 'ENGINEERING' }, { ...meta, source: 'MANUAL' }])(
        'requires a linked engineering source for %j', source => {
            const wrapper = render(source);
            expect(wrapper.get('.not-linked-state').text()).toContain('No engineering calculation linked');
            expect(wrapper.get('.hint').text()).toContain('Link a transport engineering calculation');
            expect(wrapper.find('.btn-sync').exists()).toBe(false);
        });

    it('shows the linked job prefix and timestamp from the permit payload', () => {
        const wrapper = render();
        expect(wrapper.get('.mono').text()).toBe('engjob-1...');
        expect(wrapper.text()).toContain(new Date(updatedAt).toLocaleString());
    });

    it('distinguishes an unknown last sync from a valid date', () => {
        expect(render({ ...meta, updatedAt: null }).text()).toContain('Never');
    });

    it('uses the displayed units and leaves missing dimensions unavailable', () => {
        const values = render().findAll('.dim-value').map(item => item.text());
        expect(values).toEqual(["9'-10\"", 'N/A', 'N/A', '220 lb']);
    });

    it('shows the number of axle groups only when supplied', () => {
        expect(render().find('.axle-summary').exists()).toBe(false);
        expect(render(meta, [{}, {}]).get('.axle-summary').text()).toContain('2 axle groups');
    });

    it('requests sync from the parent and protects against duplicate clicks', async () => {
        vi.useFakeTimers();
        const wrapper = render();
        const sync = wrapper.get('.btn-sync');
        await sync.trigger('click');
        expect(sync.element.disabled).toBe(true);
        expect(sync.text()).toContain('Syncing');
        await sync.trigger('click');
        expect(wrapper.emitted('sync')).toEqual([[]]);
        await vi.advanceTimersByTimeAsync(1000);
        expect(sync.element.disabled).toBe(false);
    });
});
