import { expect, it, vi } from 'vitest';
import controller from '@/controllers/permits/permits_controller';
import { PermitCasesAPI } from '@/adapters/permitCasesAdapter';

vi.mock('@/controllers/permits/permits_controller', () => ({
    default: {
        createUSPermitCase: vi.fn(), updatePermitCase: vi.fn(),
        getPermitCase: vi.fn(), listPermitCases: vi.fn(),
    },
}));

it('passes the selected route to FastAPI and returns the store response shape', async () => {
    controller.createUSPermitCase.mockResolvedValue({ id: 'case-1' });
    const result = await PermitCasesAPI.createUSPermitCase('project', 'route', 'Title');
    expect(controller.createUSPermitCase).toHaveBeenCalledWith('project', { route_id: 'route', title: 'Title' });
    expect(result).toEqual({ result: true, data: { id: 'case-1' }, message: null });
});

it('keeps failed updates distinct from successful permit responses', async () => {
    controller.updatePermitCase.mockRejectedValue({ response: { data: { detail: 'Version conflict' } } });
    expect(await PermitCasesAPI.updatePermitCase('case-1', { width: 3 })).toEqual({
        result: false, data: null, message: 'Version conflict',
    });
});
