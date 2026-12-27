import { expect, it } from 'vitest';
import { buildReviewBundle, canExport } from '@/features/permits/us/reviewBundle';

const ready = {
    id: '1', project_id: '2', route_id: '3', updated_at: '2026-12-01', status: 'ready',
    payload_json: {}, rollup_json: { validation: { blockingIssues: [] }, conflicts: [] }
};

it('requires explicit readiness and complete validation', () => {
    expect(canExport(ready)).toBe(true);
    for (const update of [
        { status: 'draft' }, { payload_json: null }, { rollup_json: {} },
        { rollup_json: { validation: { blockingIssues: ['missing'] }, conflicts: [] } },
        { rollup_json: { validation: { blockingIssues: [] }, conflicts: [{ severity: 'block' }] } }
    ]) expect(canExport({ ...ready, ...update })).toBe(false);
});

it('rejects oversized attachments before building the archive', async () => {
    await expect(buildReviewBundle(ready, [{ size: 50 * 1024 * 1024 + 1 }])).rejects.toThrow('50 MiB');
});
