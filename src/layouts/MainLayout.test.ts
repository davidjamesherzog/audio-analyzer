// @vitest-environment happy-dom

import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, test, vi } from 'vitest'

const quasar = vi.hoisted(() => ({
  setDark: vi.fn(),
}))

vi.mock('quasar', () => ({
  useQuasar: () => ({ dark: { set: quasar.setDark } }),
}))

import MainLayout from './MainLayout.vue'

function mountLayout() {
  return mount(MainLayout, {
    global: {
      stubs: {
        QLayout: {
          name: 'QLayout',
          props: ['view'],
          template: '<div class="q-layout"><slot /></div>',
        },
        QHeader: {
          name: 'QHeader',
          props: { elevated: Boolean },
          template: '<header class="q-header"><slot /></header>',
        },
        QToolbar: { template: '<div class="q-toolbar"><slot /></div>' },
        QToolbarTitle: { template: '<div class="q-toolbar-title"><slot /></div>' },
        QBtn: {
          name: 'QBtn',
          props: ['ariaLabel', 'icon', 'label'],
          emits: ['click'],
          template:
            '<button type="button" :aria-label="ariaLabel" @click="$emit(\'click\')">{{ label }}</button>',
        },
        QPageContainer: { template: '<main class="q-page-container"><slot /></main>' },
        RouterView: {
          name: 'RouterView',
          template: '<div data-testid="router-view">Rendered page</div>',
        },
      },
    },
  })
}

beforeEach(() => {
  localStorage.clear()
  quasar.setDark.mockReset()
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false })),
  )
})

describe('MainLayout', () => {
  test('uses the expected Quasar layout and elevated application header', () => {
    const wrapper = mountLayout()

    expect(wrapper.getComponent({ name: 'QLayout' }).props('view')).toBe('lHh Lpr lFf')
    expect(wrapper.getComponent({ name: 'QHeader' }).props('elevated')).toBe(true)
    expect(wrapper.find('[data-testid="app-header"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="app-toolbar"]').exists()).toBe(true)
  })

  test('renders the application title and descriptive subtitle', () => {
    const wrapper = mountLayout()
    expect(wrapper.get('[data-testid="app-title"]').text()).toBe('Audio Analyzer')
    expect(wrapper.get('[data-testid="app-subtitle"]').text()).toBe(
      'Open a local file and inspect decoded signal metrics',
    )
  })

  test('renders the active route inside the page container', () => {
    const wrapper = mountLayout()
    const pageContainer = wrapper.get('[data-testid="page-container"]')

    expect(pageContainer.findComponent({ name: 'RouterView' }).exists()).toBe(true)
    expect(pageContainer.get('[data-testid="router-view"]').text()).toBe('Rendered page')
  })

  test('toggles dark mode and saves the preference', async () => {
    const wrapper = mountLayout()
    const toggle = wrapper.getComponent({ name: 'QBtn' })

    expect(quasar.setDark).toHaveBeenCalledWith(false)
    expect(toggle.props()).toMatchObject({
      ariaLabel: 'Switch to dark mode',
      icon: 'dark_mode',
      label: 'Dark mode',
    })

    await toggle.trigger('click')

    expect(quasar.setDark).toHaveBeenLastCalledWith(true)
    expect(localStorage.getItem('audio-analyzer-theme')).toBe('dark')
    expect(toggle.props()).toMatchObject({
      ariaLabel: 'Switch to light mode',
      icon: 'light_mode',
      label: 'Light mode',
    })
  })

  test('restores a saved preference before considering the system setting', () => {
    localStorage.setItem('audio-analyzer-theme', 'light')
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true })),
    )

    mountLayout()

    expect(quasar.setDark).toHaveBeenCalledWith(false)
  })

  test('uses the system preference when no theme has been saved', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true })),
    )

    const wrapper = mountLayout()

    expect(quasar.setDark).toHaveBeenCalledWith(true)
    expect(wrapper.getComponent({ name: 'QBtn' }).props('label')).toBe('Light mode')
  })
})
