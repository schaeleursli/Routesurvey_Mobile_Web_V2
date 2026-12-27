import { expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import Branding from '@/components/templates/builder/BrandingConfig.vue';
import Vehicle from '@/components/permits/blocks/VehicleLoadBlock.vue';
import { metersToFeetInches, feetInchesToMeters } from '@/utils/imperialUnits';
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

it('rounds total inches before splitting a dimension into feet and inches', () => {
    expect(metersToFeetInches(feetInchesToMeters(19, 0))).toEqual({ feet: 19, inches: 0 });
    expect(metersToFeetInches(11.9 * 0.0254)).toEqual({ feet: 1, inches: 0 });
    expect(metersToFeetInches(feetInchesToMeters(19, 25))).toEqual({ feet: 21, inches: 1 });
});

it('can edit a new vehicle without mutating a partially initialized transport', async () => {
    const payload = immutable({ transport: { name: 'Trailer' } });
    const wrapper = mount(Vehicle, { props: { payload } });
    await wrapper.get('input').setValue('12');
    expect(wrapper.emitted('update')[0][0].transport).toEqual({
        name: 'Trailer', overall: { width_m: 144 * 0.0254 }
    });
});

it('marks only the edited engineering value as manual', async () => {
    const source = { source: 'ENGINEERING', calcJobId: 'test' };
    const payload = immutable({ transport: { overall: {
        width_m: 3, _width_m_meta: source, _length_m_meta: source
    } } });
    const wrapper = mount(Vehicle, { props: { payload } });
    await wrapper.get('input').setValue('14');
    expect(wrapper.emitted('update')[0][0].transport.overall).toMatchObject({
        _width_m_meta: { source: 'MANUAL' }, _length_m_meta: source
    });
});

it('emits a full snapshot for the first cover selection on a blank template', async () => {
    const template = immutable({ snapshot: { orientation: 'portrait', sections: [] } });
    const wrapper = mount(Branding, { props: { template } });
    await wrapper.findAll('.preset-card')[1].trigger('click');
    expect(wrapper.emitted('update:snapshot')[0][0]).toEqual({
        ...template.snapshot, branding: { coverPreset: 'cover_technical_b' }
    });
});
