<template>
  <q-layout data-testid="main-layout" view="lHh Lpr lFf">
    <q-header data-testid="app-header" class="app-header" elevated>
      <q-toolbar data-testid="app-toolbar" class="app-toolbar">
        <q-toolbar-title data-testid="app-title-container" class="app-toolbar__title">
          <span data-testid="app-title">Audio Analyzer</span>
          <small data-testid="app-subtitle"
            >Open a local file and inspect decoded signal metrics</small
          >
        </q-toolbar-title>
        <q-btn
          data-testid="theme-toggle"
          class="theme-toggle"
          flat
          no-caps
          :icon="isDark ? 'light_mode' : 'dark_mode'"
          :label="isDark ? 'Light mode' : 'Dark mode'"
          :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="toggleTheme"
        />
      </q-toolbar>
    </q-header>

    <q-page-container data-testid="page-container">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar'
import { ref } from 'vue'

const themeStorageKey = 'audio-analyzer-theme'
const $q = useQuasar()
const savedTheme = typeof window === 'undefined' ? null : localStorage.getItem(themeStorageKey)
const prefersDark =
  typeof window === 'undefined'
    ? false
    : (window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false)
const isDark = ref(savedTheme === 'dark' || (savedTheme === null && prefersDark))

$q.dark.set(isDark.value)

function toggleTheme() {
  isDark.value = !isDark.value
  $q.dark.set(isDark.value)
  if (typeof window !== 'undefined') {
    localStorage.setItem(themeStorageKey, isDark.value ? 'dark' : 'light')
  }
}
</script>
