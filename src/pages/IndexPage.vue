<template>
  <q-page class="analyzer-page">
    <div class="analyzer-shell">
      <section class="hero-panel">
        <div class="hero-copy">
          <p class="eyebrow">Local Audio Inspection</p>
          <h1 data-testid="page-title">Pick a file and inspect its signal data in the browser.</h1>
          <p class="hero-text">
            The app decodes the selected audio file locally and reports file metadata, duration,
            sample rate, channel count, peak level, and RMS level.
          </p>
        </div>

        <audio-file-picker
          :selected-file="selectedFile"
          :error-message="errorMessage"
          :is-analyzing="isAnalyzing"
          @file-selected="analyzeFile"
        />
      </section>

      <section v-if="selectedFile" data-testid="file-content" class="content-grid">
        <stats-card
          title="File details"
          description="Basic metadata from the selected file."
          :items="fileStats"
        />
        <audio-preview-card v-if="previewUrl" :source="previewUrl" />
      </section>

      <section v-if="analysis" data-testid="analysis-content" class="analysis-tabs">
        <q-tabs
          v-model="activeTab"
          data-testid="analysis-tabs"
          class="analysis-tabs__nav"
          active-color="secondary"
          align="left"
          indicator-color="secondary"
          inline-label
          no-caps
        >
          <q-tab data-testid="tracks-tab" icon="graphic_eq" label="Tracks" name="tracks" />
          <q-tab data-testid="details-tab" icon="analytics" label="Details" name="details" />
        </q-tabs>

        <q-tab-panels v-model="activeTab" animated class="analysis-tab-panels">
          <q-tab-panel name="tracks" data-testid="tracks-panel">
            <vocal-extraction-card
              :is-extracting="isSeparatingStems"
              :progress="stemSeparationProgress"
              :stems="stemPreviews"
              :status="stemSeparationStatus"
              @extract="extractStems"
              @export="exportStems"
            />
          </q-tab-panel>

          <q-tab-panel name="details" data-testid="details-panel">
            <div class="content-grid analysis-tab-grid">
              <stats-card
                title="Overall analysis"
                description="Decoded PCM data measured after loading the file into Web Audio."
                :items="overallAnalysisStats"
              />
              <channel-levels-card
                :channels="analysis.channelAnalyses"
                :channel-count="analysis.numberOfChannels"
              />
            </div>
          </q-tab-panel>
        </q-tab-panels>
      </section>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import AudioFilePicker from 'src/components/audio/AudioFilePicker.vue'
import AudioPreviewCard from 'src/components/audio/AudioPreviewCard.vue'
import ChannelLevelsCard from 'src/components/audio/ChannelLevelsCard.vue'
import StatsCard from 'src/components/audio/StatsCard.vue'
import VocalExtractionCard from 'src/components/audio/VocalExtractionCard.vue'
import { useAudioAnalyzer } from 'src/composables/useAudioAnalyzer'

const activeTab = ref<'details' | 'tracks'>('tracks')

const {
  analysis,
  analyzeFile,
  errorMessage,
  exportStems,
  extractStems,
  fileStats,
  isAnalyzing,
  isSeparatingStems,
  overallAnalysisStats,
  previewUrl,
  selectedFile,
  stemPreviews,
  stemSeparationProgress,
  stemSeparationStatus,
} = useAudioAnalyzer()
</script>
