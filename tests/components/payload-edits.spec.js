import { expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import Escort from '@/components/permits/blocks/EscortWindowsBlock.vue';
import Evidence from '@/components/permits/blocks/EvidenceAnnexBlock.vue';
import Summary from '@/components/permits/blocks/PermitSummaryBlock.vue';
import Route from '@/components/permits/blocks/RouteDefinitionBlock.vue';
import Flow from '@/components/templates/builder/FlowConfig.vue';
import Content from '@/components/templates/builder/ContentConfig.vue';
import draggable from 'vuedraggable';

function immutable(value) {
    if (value && typeof value === 'object') {
        Object.values(value).forEach(immutable);
        Object.freeze(value);
    }
    return value;
}

it('initializes missing evidence on edit and keeps unrelated fields', async () => {
    const payload = immutable({ title: 'Survey' });
    const wrapper = mount(Evidence, { props: { payload } });
    await wrapper.get('input').setValue(true);
    expect(wrapper.emitted('update')[0][0]).toMatchObject({
        title: 'Survey', attachments: { routeMapProvided: true, notes: '' }
    });
});

it('edits travel days and accepts a replacement payload', async () => {
    const payload = immutable({ escort: { travelWindows: [{ days: ['TUE'] }] } });
    const wrapper = mount(Escort, { props: { payload } });
    await wrapper.get('input[value="MON"]').setValue(true);
    expect(wrapper.emitted('update')[0][0].escort.travelWindows[0].days).toEqual(['TUE', 'MON']);
    await wrapper.setProps({ payload: immutable({}) });
    await wrapper.get('.btn-add').trigger('click');
    expect(wrapper.emitted('update')[1][0].escort.travelWindows[0].days).toEqual([]);
});

it('updates summary fields without changing the source', async () => {
    const payload = immutable({ route: { id: 'R1' }, compliance: {} });
    const wrapper = mount(Summary, { props: { payload } });
    await wrapper.findAll('input')[1].setValue('Alex');
    expect(wrapper.emitted('update')[0][0]).toMatchObject({
        route: { id: 'R1' }, compliance: { preparedBy: 'Alex' }
    });
});

it('shows the existing origin, converts miles and emits new waypoint arrays', async () => {
    const payload = immutable({ route: { origin: 'A', waypoints: [{ name: 'B' }] } });
    const wrapper = mount(Route, { props: { payload } });
    expect(wrapper.get('input').element.value).toBe('A');
    await wrapper.get('input[type="number"]').setValue('100');
    expect(wrapper.emitted('update')[0][0].route.distance_km).toBe(161);
    await wrapper.get('.btn-add').trigger('click');
    expect(wrapper.emitted('update')[1][0].route.waypoints).toHaveLength(2);
});

it.each([[Flow, 'steps'], [Content, 'sections']])('emits a reordered template snapshot for $1', (component, key) => {
    const entries = [{ id: 'a', order: 0 }, { id: 'b', order: 1 }];
    const template = immutable({ snapshot: { [key]: entries, title: 'Report' } });
    const wrapper = mount(component, { props: { template } });
    wrapper.getComponent(draggable).vm.$emit('update:modelValue', [...entries].reverse());
    expect(wrapper.emitted('update:snapshot')[0][0]).toEqual({
        [key]: [{ id: 'b', order: 0 }, { id: 'a', order: 1 }], title: 'Report'
    });
});
