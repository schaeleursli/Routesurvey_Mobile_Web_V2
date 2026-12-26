// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { createApp, h, nextTick } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { choices, trailerFor, checkTrailer, calculatorUrl } from '@/utils/fm01';
import { validateTransport } from '@/utils/planning_validation';
import { usePlanningStore } from '@/stores/planning';
import Picker from '@/views/planning/components/FaymonvillePicker.vue';
import routes from '@/controllers/planned_routes/planned_routes_controller';

vi.mock('@/controllers/planned_routes/planned_routes_controller', () => ({
    default: { addPlannedRoute: vi.fn(async () => ({result: true})) }
}));

describe('Faymonville planning library', () => {
    it('passes only the exact fleet key and revision for local calculation', () => {
        expect(calculatorUrl('unknown')).toBeNull();
        for (const {key} of choices) {
            const url = new URL(calculatorUrl(key), 'https://planning.test');
            expect(url.pathname).toBe('/FM-03.html');
            expect(Object.fromEntries(new URLSearchParams(url.hash.slice(1))))
                .toEqual({key, source: trailerFor(key).fm01.revision});
        }
    });
    it('keeps all reference options out of the metric calculations', () => {
        expect(new Set(choices.map(c => c.key)).size).toBe(114);
        expect(choices.filter(c => c.status === 'SCREENING_ONLY')).toHaveLength(7);
        for (const row of choices) {
            const trailer = trailerFor(row.key);
            const result = validateTransport({weight_kg: 30000}, {trailer});
            expect(result.messages[0].message).toContain('FM-01 HOLD');
            if (row.status === 'REFERENCE_ONLY') {
                expect(result.isValid).toBe(false);
                expect(Object.values(result.metrics).every(n => n === null)).toBe(true);
            } else {
                expect(result.status).toBe('warning');
                expect(result.metrics.totalLength_m).toBe(row.lengthM);
            }
        }
        expect(() => trailerFor('bad')).toThrow();
    });

    it('replaces the draft, restores the deck, blocks stale saves and clears manual fields', async () => {
        localStorage.clear();
        setActivePinia(createPinia());
        const store = usePlanningStore();
        store.equipment.trailer.document = 'unrelated';
        const app = createApp(() => h(Picker, {
            current: store.equipment.trailer.fm01?.key,
            onApply: value => { store.equipment.trailer = value; }
        }));
        const root = document.createElement('div');
        app.mount(root);
        try {
            const select = root.querySelector('select');
            expect(select.options.length).toBe(115);
            select.value = 'HW2-12/extended';
            select.dispatchEvent(new Event('change'));
            await nextTick();
            expect(root.textContent).toContain('205220 lb');
            expect(root.querySelector('[data-testid="fm03"]').getAttribute('href')).toBe(calculatorUrl(select.value));
            expect(root.textContent).toContain('21.9456 m deck');
            expect(trailerFor('HW2-12/extended').tare_weight_kg).toBeNull();
            expect(trailerFor('MO-NA-4').num_axles).toBeNull();
            select.value = 'VM-WIT/extended';
            select.dispatchEvent(new Event('change'));
            await nextTick();
            expect(root.querySelector('[data-testid="fm03"]').getAttribute('href')).toBe(calculatorUrl(select.value));
            root.querySelector('button').click();
            await nextTick();
            expect(store.equipment.trailer.document).toBeUndefined();
            expect(store.totalWeight).toBeNull();
            expect(store.totalHeight).toBeNull();
            expect((await store.savePlan()).result).toBe(false);
            const restored = usePlanningStore(createPinia());
            expect(restored.equipment.trailer.deck_length_m).toBe(10.2);
            expect(restored.hasCriticalErrors).toBe(true);
            root.querySelector('button:last-child').click();
            await nextTick();
            expect(store.equipment.trailer.fm01).toBeUndefined();
            expect(store.equipment.trailer.deck_length_m).toBeNull();
            const key = choices.find(c => c.status === 'SCREENING_ONLY').key;
            restored.equipment.trailer = trailerFor(key);
            restored.cargo.weight_kg = 30000;
            expect((await restored.savePlan()).result).toBe(true);
            expect(routes.addPlannedRoute.mock.calls[0][0].TrailerNotes).toContain('FM-01 HOLD ' + key);
            restored.equipment.trailer.width_m++;
            expect(checkTrailer(restored.equipment.trailer)).toContain('changed');
            restored.equipment.trailer.fm01.revision = 'stale';
            expect((await restored.savePlan()).result).toBe(false);
            expect(routes.addPlannedRoute).toHaveBeenCalledTimes(1);
        } finally { app.unmount(); localStorage.clear(); }
    });
});
