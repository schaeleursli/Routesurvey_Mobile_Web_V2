import type { Page } from '../../browser';
import source from './permits.fixtures.json' with { type: 'json' };

// Per-context API state. Only the test server assigns decisions and readiness.
export async function servePermits(page: Page) {
    const { ids, api } = structuredClone(source);
    const job = { id: 'calc-01', name: 'Test combination', status: 'complete', created_at: '2026-01-01' };
    const items = [
        { id: 'kml', kind: 'ATTACHMENT', path: 'attachments.kmlProvided', message: 'KML route file required' },
        { id: 'clearance', kind: 'ATTACHMENT', path: 'attachments.clearanceEvidenceProvided', message: 'Clearance evidence required' },
        { id: 'author', kind: 'FIELD', path: 'compliance.preparedBy.name', message: 'Prepared by' }
    ].map(item => ({ ...item, itemId: item.id, requiredBy: ['CA'], level: 'block', rationale: ['Required for review'] }));
    function record(raw: typeof api.permitCaseDetail.case_blocked_001 | typeof api.permitCaseDetail.case_ready_002) {
        const dimensions = raw.payload_json.transport.overall;
        const overall: Record<string, number | { source: string }> = {
            width_m: (dimensions.width_ft * 12 + dimensions.width_in) * .0254,
            height_m: (dimensions.height_ft * 12 + dimensions.height_in) * .0254,
            length_m: (dimensions.length_ft * 12 + dimensions.length_in) * .0254,
            gross_kg: dimensions.gross_lbs * .45359237
        };
        const meta = { source: 'ENGINEERING', calcJobId: job.id, confidence: 'TEST' };
        return {
            ...raw,
            payload_json: {
                ...raw.payload_json,
                transport: { overall, performance: { traction: { gradePct: 4, requiredForce_N: 120000, availableForce_N: 144000, safetyFactor: 1.2, _meta: meta } } },
                sweptPath: { segments: [{ segmentId: 'bend', segmentName: 'Test bend', minClearance_m: .5, conflicts: [], _meta: meta }] }
            },
            rollup_json: {
                ...raw.rollup_json, rollup: { requiredItems: items },
                validation: { blockingIssues: raw.status === 'blocked' ? items.slice(0, 2) : [], warnings: [] as { message: string }[] }
            }
        };
    }
    const cases = new Map(Object.entries(api.permitCaseDetail).map(([id, raw]) => [id, record(raw)]));
    const linked = new Set<string>();
    await page.route('**/api/v1/**', async route => {
        const req = route.request();
        const path = new URL(req.url()).pathname.slice('/api/v1/'.length);
        const send = (json: unknown) => route.fulfill({ json });
        if (path === 'calc-jobs') return send([job]);
        if (path === 'projects/' + ids.projectId + '/permit-cases') return send([...cases.values()]);
        if (path === 'projects/' + ids.projectId + '/permit-cases/us' && req.method() === 'POST') {
            const draft = structuredClone(cases.get(ids.blockedCaseId)!);
            const { title, route_id } = req.postDataJSON();
            Object.assign(draft, { title, route_id, id: 'new-draft', status: 'draft', readiness_score: 0 });
            draft.rollup_json.conflicts = [];
            draft.rollup_json.validation = { blockingIssues: [], warnings: [{ message: 'Complete evidence fields' }] };
            cases.set(draft.id, draft);
            return send(draft);
        }
        const [resource, id, action] = path.split('/');
        const data = cases.get(id);
        if (resource === 'permit-cases' && data) {
            if (action === 'engineering-status') return send({ is_linked: linked.has(id), engineering_job_id: linked.has(id) ? job.id : null });
            if (action === 'link-engineering' && req.method() === 'POST') {
                linked.add(id);
                data.payload_json.transport.overall._width_m_meta = { source: 'ENGINEERING' };
                return send({ success: true });
            }
            if (!action && req.method() === 'PATCH') {
                const { title, payload_json } = req.postDataJSON();
                data.title = title ?? data.title;
                data.payload_json = payload_json;
                const { kmlProvided, clearanceEvidenceProvided } = payload_json.attachments;
                const missing = items.slice(0, 2).filter((_, i) => ![kmlProvided, clearanceEvidenceProvided][i]);
                data.rollup_json.validation.blockingIssues = missing;
                if (id === 'new-draft') {
                    data.status = missing.length ? 'blocked' : 'ready';
                    data.readiness_score = 100 - 25 * missing.length;
                }
                return send(data);
            }
            if (!action && req.method() === 'GET') return send(data);
        }
        return route.fulfill({ status: 404, json: { detail: 'Unknown case request ' + path } });
    });
}
