import { mount } from '@vue/test-utils';
import AppDialog from '../src/components/Dialog/AppDialog.vue';
import StatusChip from '../src/components/Monitor/StatusChip.vue';

// jsdom has no Web Crypto; the EJ2 base uses it to build element ids.
beforeAll(() => {
  if (!(window as any).crypto) {
    Object.defineProperty(window, 'crypto', { value: { getRandomValues: (a: Uint32Array) => a.fill(1) } });
  }
});

describe('AppDialog', () => {
  it('moves the slot content into a modal dialog and removes it on unmount', () => {
    const wrapper = mount(AppDialog, {
      props: { title: 'Inventory' },
      slots: { default: '<p id="body-text">Hello</p>', footer: '<button id="foot-btn">Close</button>' },
      attachTo: document.body
    });
    const dialog = document.querySelector('.e-dialog.showcase-dialog') as HTMLElement;
    expect(dialog).not.toBeNull();
    expect(dialog.querySelector('.e-dlg-header')!.textContent).toBe('Inventory');
    expect(dialog.querySelector('.e-dlg-content #body-text')).not.toBeNull();
    expect(dialog.querySelector('.e-footer-content #foot-btn')).not.toBeNull();
    wrapper.unmount();
    expect(document.querySelector('.e-dialog')).toBeNull();
  });
});

describe('ViewEngineersDialog', () => {
  it('shows only the selected team\'s engineers; the other panels stay hidden', async () => {
    const engineer = (id: string, name: string) => ({ id, engineerName: name, skillLevel: 'Senior', expertise: 'X', isAvailable: true });
    (window as any).fetch = (globalThis as any).fetch = jest.fn((url: string) => {
      const team = decodeURIComponent(url.split('team=')[1]);
      const body = [engineer(team + '1', team + ' A'), engineer(team + '2', team + ' B'), engineer(team + '3', team + ' C')];
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body), text: () => Promise.resolve(JSON.stringify(body)) });
    });
    const { default: ViewEngineersDialog } = await import('../src/templates/support/ViewEngineersDialog.vue');
    const wrapper = mount(ViewEngineersDialog, { attachTo: document.body });
    for (let i = 0; i < 20 && !document.querySelector('.team-tabs .e-tab'); i++) { await new Promise((r) => setTimeout(r, 20)); }
    const tabs = document.querySelector('.team-tabs') as HTMLElement;
    expect(tabs.querySelector('.e-tab')).not.toBeNull();
    const outside = Array.from(tabs.querySelectorAll('.eng-list')).filter((p) => !p.closest('.e-tab') && !p.closest('[hidden]'));
    expect(outside.length).toBe(0);
    expect(tabs.querySelectorAll('.e-tab .eng-row').length).toBe(3);
    wrapper.unmount();
  });
});

describe('StatusChip', () => {
  it('shows the status text', () => {
    const wrapper = mount(StatusChip, { props: { status: 'Failed' } });
    expect(wrapper.text()).toContain('Failed');
  });
});
