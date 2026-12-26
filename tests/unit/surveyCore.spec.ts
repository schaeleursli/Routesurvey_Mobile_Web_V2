import { describe, expect, it } from 'vitest';
import { computeKpis, getVisibleDimensionFields, getSubtypes, type SurveySchemaV1 } from '@/lib/surveyCore';

const schema: SurveySchemaV1 = { config: {
    types: [{ id: 'road', label: 'Road', subtypes: [{ id: 'bend', label: 'Bend' }] }],
    fields: [
        { key: 'width', label: 'Width', type: 'number' },
        { key: 'radius', label: 'Radius', type: 'number', forTypes: ['road'], forSubtypes: ['bend'] },
    ],
} };

describe('survey review', () => {
    it('selects applicable fields and subtypes', () => {
        expect(getSubtypes(schema, 'road')[0].id).toBe('bend');
        expect(getSubtypes(schema, 'bridge')).toEqual([]);
        expect(getVisibleDimensionFields(schema, 'road', 'bend')).toHaveLength(2);
        expect(getVisibleDimensionFields(schema, 'road', 'straight')).toHaveLength(1);
        expect(getVisibleDimensionFields(schema, 'bridge', 'bend')).toHaveLength(1);
    });
    it('distinguishes zero measurements from blank values', () => {
        const point = { id: '1', category: 'observation', notes: ' ', dimensions: { width: '' } };
        expect(computeKpis(schema, point).overall).toBe('empty');
        const measured = { ...point, dimensions: { width: 0 } };
        expect(computeKpis(schema, measured).overall).toBe('partial');
        expect(computeKpis(schema, { ...measured, photos: [{ id: '1' }], notes: 'Closed' }).overall).toBe('complete');
    });
});
