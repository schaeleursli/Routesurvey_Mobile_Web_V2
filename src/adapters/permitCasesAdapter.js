import controller from '@/controllers/permits/permits_controller';

async function request(operation) {
    try {
        return { result: true, data: await operation(), message: null };
    } catch (error) {
        const detail = error.response?.data?.detail;
        const message = typeof detail === 'string' ? detail : error.message;
        return { result: false, data: null, message: message || 'Permit request failed' };
    }
}

export const PermitCasesAPI = {
    createUSPermitCase: (projectId, routeId, title) =>
        request(() => controller.createUSPermitCase(projectId, { route_id: routeId, title })),
    getPermitCase: id => request(() => controller.getPermitCase(id)),
    updatePermitCase: (id, payload) => request(() => controller.updatePermitCase(id, payload)),
    getProjectPermitCases: projectId => request(() => controller.listPermitCases(projectId)),
};
