// @vitest-environment happy-dom

import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import type { StatItem, StemPreview } from 'src/composables/useAudioAnalyzer'
import type { AudioAnalysisSummary } from 'src/utils/audio-analysis'

import IndexPage from './IndexPage.vue'

const analyzeFile = vi.fn()
const extractStems = vi.fn()
const exportStems = vi.fn()

const analyzer = {
  analysis: ref<AudioAnalysisSummary | null>(null),
  analyzeFile,
  errorMessage: ref(''),
  exportStems,
  extractStems,
  fileStats: ref<StatItem[]>([]),
  isAnalyzing: ref(false),
  isSeparatingStems: ref(false),
  overallAnalysisStats: ref<StatItem[]>([]),
  previewUrl: ref<string | null>(null),
  selectedFile: ref<File | null>(null),
  stemPreviews: ref<StemPreview[]>([]),
  stemSeparationProgress: ref<number | null>(null),
  stemSeparationStatus: ref(''),
}

vi.mock('src/composables/useAudioAnalyzer', () => ({
  useAudioAnalyzer: () => analyzer,
}))

const analysis: AudioAnalysisSummary = {
  durationSeconds: 1,
  sampleRate: 48_000,
  numberOfChannels: 1,
  frameCount: 48_000,
  sampleCount: 48_000,
  peakAmplitude: 0.75,
  peakDbfs: -2.5,
  rmsAmplitude: 0.25,
  rmsDbfs: -12.04,
  channelAnalyses: [
    {
      channelNumber: 1,
      peakAmplitude: 0.75,
      peakDbfs: -2.5,
      rmsAmplitude: 0.25,
      rmsDbfs: -12.04,
    },
  ],
}

function mountPage() {
  return mount(IndexPage, {
    global: {
      stubs: {
        QPage: { template: '<main class="q-page"><slot /></main>' },
        QBanner: { template: '<div class="q-banner"><slot /></div>' },
        QBtn: {
          emits: ['click'],
          template:
            '<button class="q-btn" type="button" @click="$emit(\'click\')"><slot /></button>',
        },
        QCard: { template: '<section class="q-card"><slot /></section>' },
        QCardSection: { template: '<div class="q-card-section"><slot /></div>' },
        QCheckbox: { template: '<label class="q-checkbox" />' },
        QLinearProgress: { template: '<div class="q-linear-progress" />' },
        QTabs: {
          name: 'QTabs',
          props: ['modelValue'],
          emits: ['update:modelValue'],
          template: '<div class="q-tabs"><slot /></div>',
        },
        QTab: {
          name: 'QTab',
          props: ['label', 'name'],
          template:
            '<button type="button" @click="$parent.$emit(\'update:modelValue\', name)">{{ label }}</button>',
        },
        QTabPanels: {
          name: 'QTabPanels',
          props: ['modelValue'],
          template: '<div class="q-tab-panels"><slot /></div>',
        },
        QTabPanel: {
          name: 'QTabPanel',
          props: ['name'],
          template: '<div v-if="$parent.modelValue === name"><slot /></div>',
        },
        AudioFilePicker: {
          name: 'AudioFilePicker',
          props: ['selectedFile', 'errorMessage', 'isAnalyzing'],
          emits: ['fileSelected'],
          template: '<div class="audio-file-picker" />',
        },
        StatsCard: {
          name: 'StatsCard',
          props: ['title', 'description', 'items'],
          template: '<div class="stats-card" />',
        },
        AudioPreviewCard: {
          name: 'AudioPreviewCard',
          props: ['source'],
          template: '<div class="audio-preview-card" />',
        },
        ChannelLevelsCard: {
          name: 'ChannelLevelsCard',
          props: ['channels', 'channelCount'],
          template: '<div class="channel-levels-card" />',
        },
        VocalExtractionCard: {
          name: 'VocalExtractionCard',
          props: ['isExtracting', 'progress', 'stems', 'status'],
          emits: ['extract', 'export'],
          template: '<div class="vocal-extraction-card" />',
        },
      },
    },
  })
}

beforeEach(() => {
  analyzer.analysis.value = null
  analyzer.errorMessage.value = ''
  analyzer.fileStats.value = []
  analyzer.isAnalyzing.value = false
  analyzer.isSeparatingStems.value = false
  analyzer.overallAnalysisStats.value = []
  analyzer.previewUrl.value = null
  analyzer.selectedFile.value = null
  analyzer.stemPreviews.value = []
  analyzer.stemSeparationProgress.value = null
  analyzer.stemSeparationStatus.value = ''
  analyzeFile.mockReset()
  extractStems.mockReset()
  exportStems.mockReset()
})

describe('IndexPage', () => {
  test('renders the introduction and only the file picker before a file is selected', () => {
    const wrapper = mountPage()
    const picker = wrapper.getComponent({ name: 'AudioFilePicker' })

    expect(wrapper.get('[data-testid="page-title"]').text()).toBe(
      'Pick a file and inspect its signal data in the browser.',
    )
    expect(picker.props()).toMatchObject({
      selectedFile: null,
      errorMessage: '',
      isAnalyzing: false,
    })
    expect(wrapper.find('[data-testid="file-content"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="analysis-content"]').exists()).toBe(false)
    expect(wrapper.findComponent({ name: 'StatsCard' }).exists()).toBe(false)
    expect(wrapper.findComponent({ name: 'AudioPreviewCard' }).exists()).toBe(false)
    expect(wrapper.findComponent({ name: 'ChannelLevelsCard' }).exists()).toBe(false)
  })

  test('passes picker state through and analyzes files emitted by the picker', async () => {
    const file = new File(['audio'], 'track.wav', { type: 'audio/wav' })
    analyzer.errorMessage.value = 'Decode failed'
    analyzer.isAnalyzing.value = true
    const wrapper = mountPage()
    const picker = wrapper.getComponent({ name: 'AudioFilePicker' })

    picker.vm.$emit('fileSelected', file)
    await wrapper.vm.$nextTick()

    expect(picker.props('errorMessage')).toBe('Decode failed')
    expect(picker.props('isAnalyzing')).toBe(true)
    expect(analyzeFile).toHaveBeenCalledOnce()
    expect(analyzeFile).toHaveBeenCalledWith(file)
  })

  test('shows file details and a preview after a file is selected', () => {
    const file = new File(['audio'], 'track.wav', { type: 'audio/wav' })
    const fileStats = [{ label: 'File name', value: 'track.wav' }]
    analyzer.selectedFile.value = file
    analyzer.fileStats.value = fileStats
    analyzer.previewUrl.value = 'blob:track-preview'
    const wrapper = mountPage()
    const stats = wrapper.getComponent({ name: 'StatsCard' })
    const preview = wrapper.getComponent({ name: 'AudioPreviewCard' })

    expect(stats.props()).toMatchObject({
      title: 'File details',
      description: 'Basic metadata from the selected file.',
      items: fileStats,
    })
    expect(preview.props('source')).toBe('blob:track-preview')
    expect(wrapper.findComponent({ name: 'ChannelLevelsCard' }).exists()).toBe(false)
  })

  test('shows overall statistics and channel levels on the Details tab', async () => {
    const overallStats = [{ label: 'Duration', value: '0:01.00' }]
    analyzer.analysis.value = analysis
    analyzer.overallAnalysisStats.value = overallStats
    const wrapper = mountPage()
    const extraction = wrapper.findComponent({ name: 'VocalExtractionCard' })

    expect(wrapper.getComponent({ name: 'QTabs' }).props('modelValue')).toBe('tracks')
    expect(wrapper.find('[data-testid="tracks-panel"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="details-panel"]').exists()).toBe(false)
    expect(extraction.exists()).toBe(true)
    expect(extraction.props()).toMatchObject({
      isExtracting: false,
      progress: null,
      stems: [],
      status: '',
    })

    await wrapper.get('[data-testid="details-tab"]').trigger('click')

    const stats = wrapper.getComponent({ name: 'StatsCard' })
    const levels = wrapper.getComponent({ name: 'ChannelLevelsCard' })

    expect(wrapper.getComponent({ name: 'QTabs' }).props('modelValue')).toBe('details')
    expect(wrapper.find('[data-testid="tracks-panel"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="details-panel"]').exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'VocalExtractionCard' }).exists()).toBe(false)
    expect(stats.props()).toMatchObject({
      title: 'Overall analysis',
      description: 'Decoded PCM data measured after loading the file into Web Audio.',
      items: overallStats,
    })
    expect(levels.props('channels')).toEqual(analysis.channelAnalyses)
    expect(levels.props('channelCount')).toBe(1)
  })

  test('passes selected stem exports to the analyzer', async () => {
    analyzer.analysis.value = analysis
    const wrapper = mountPage()
    await wrapper.get('[data-testid="tracks-tab"]').trigger('click')
    const extraction = wrapper.getComponent({ name: 'VocalExtractionCard' })

    expect(wrapper.find('[data-testid="details-panel"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="tracks-panel"]').exists()).toBe(true)
    extraction.vm.$emit('export', ['drums', 'other'])
    await wrapper.vm.$nextTick()

    expect(exportStems).toHaveBeenCalledWith(['drums', 'other'])
  })

  test('does not show an audio preview until a preview URL exists', () => {
    analyzer.selectedFile.value = new File(['audio'], 'track.wav')

    const wrapper = mountPage()

    expect(wrapper.findComponent({ name: 'StatsCard' }).exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'AudioPreviewCard' }).exists()).toBe(false)
  })
})
