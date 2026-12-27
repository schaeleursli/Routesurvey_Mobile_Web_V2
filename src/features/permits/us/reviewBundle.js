const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function canExport(record) {
    const rollup = record?.rollup_json;
    const issues = rollup?.validation?.blockingIssues;
    const conflicts = rollup?.conflicts;
    return Boolean(record?.id && record.project_id && record.route_id && record.updated_at
        && record.status?.toLowerCase() === 'ready' && isRecord(record.payload_json)
        && Array.isArray(issues) && issues.length === 0 && Array.isArray(conflicts)
        && conflicts.every(item => ['warn', 'warning', 'info'].includes(item?.severity)));
}

export async function buildReviewBundle(record, files = []) {
    if (!canExport(record)) throw new Error('A saved READY case with completed validation is required.');
    if (files.reduce((size, file) => size + file.size, 0) > 50 * 1024 * 1024) {
        throw new Error('Select at most 50 MiB of supporting files.');
    }
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    const { id, project_id, route_id, title, status, updated_at, readiness_score, payload_json, rollup_json } = record;
    const evidence = files.map((file, index) => {
        const name = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-120);
        const path = 'evidence/' + (index + 1) + '-' + name;
        zip.file(path, file);
        return { path, bytes: file.size };
    });
    const manifest = {
        schema: 'routesurvey.permit-review.v1', exported_at: new Date().toISOString(),
        id, project_id, route_id, title, status, updated_at, readiness_score,
        purpose: 'Application review only. This bundle grants no permit or movement authority.',
        evidence, declarations: payload_json.attachments ?? {}
    };
    const lines = [
        title, manifest.purpose, '', 'Case ' + id, 'Route ' + route_id,
        'Saved ' + updated_at, 'Status ' + status, '',
        'The case and validation records use the saved units and values.',
        'Attachment checkboxes are declarations. Only files listed below are included.',
        ...evidence.map(file => file.path), ...(evidence.length ? [] : ['No supporting files included.'])
    ];
    zip.file('README.txt', lines.join('\n'));
    for (const [name, data] of Object.entries({ manifest, application: payload_json, validation: rollup_json })) {
        zip.file(name + '.json', JSON.stringify(data, null, 2));
    }
    return zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
}
