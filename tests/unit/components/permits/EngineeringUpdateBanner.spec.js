import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import EngineeringUpdateBanner from '@/components/permits/EngineeringUpdateBanner.vue';

describe('EngineeringUpdateBanner', () => {
    afterEach(() => vi.useRealTimers());
    const render = (props = {}) => mount(EngineeringUpdateBanner, { props });

    it('tracks visibility as the parent changes the update state', async () => {
        const wrapper = render();
        expect(wrapper.classes()).not.toContain('banner-visible');
        await wrapper.setProps({ visible: true });
        expect(wrapper.classes()).toContain('banner-visible');
        expect(wrapper.text()).toContain('Engineering calculation updated');
    });

    it('announces changes without interrupting the user', () => {
        const wrapper = render({ visible: true });
        expect(wrapper.attributes()).toMatchObject({ role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
    });

    it.each([[0, 'just now'], [1, '1 minute ago'], [10, '10 minutes ago'], [60, '1 hour ago'],
        [120, '2 hours ago'], [1440, '1 day ago'], [2880, '2 days ago']])('shows elapsed time after %i minutes', (minutes, expected) => {
        vi.useFakeTimers();
        const updatedAt = new Date(Date.now() - minutes * 60000).toISOString();
        expect(render({ visible: true, updatedAt }).get('.banner-time').text()).toBe(expected);
    });

    it('leaves an unknown timestamp blank', () => {
        expect(render().get('.banner-time').text()).toBe('');
    });

    it.each([['view', 'view-changes'], ['sync', 'sync-now'], ['dismiss', 'dismiss']])(
        'emits the %s action once from a labelled button', async (selector, event) => {
            const wrapper = render({ visible: true });
            const button = wrapper.get('.btn-' + selector);
            expect(button.attributes('aria-label')).toBeTruthy();
            await button.trigger('click');
            expect(wrapper.emitted(event)).toEqual([[]]);
        });
});
