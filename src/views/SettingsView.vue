<script setup lang="ts">
import { computed } from 'vue'
import SettingRow from '@/components/settings/SettingRow.vue'
import SettingsGroup from '@/components/settings/SettingsGroup.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import SegmentedToggle from '@/components/ui/SegmentedToggle.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import { useExport } from '@/composables/useExport'
import { useSettings } from '@/composables/useSettings'
import { useTheme } from '@/composables/useTheme'
import { currencies, RIEL_PER_DOLLAR } from '@/config/currencies'
import { useFinanceStore } from '@/stores/finance'

const settings = useSettings()
const finance = useFinanceStore()
const { openExport } = useExport()
const { theme, setTheme } = useTheme()

const currencyOptions = [
  { value: 'USD', label: currencies.USD.label },
  { value: 'KHR', label: currencies.KHR.label },
] as const
const dateOptions = [
  { value: 'medium', label: '31 Dec 2026' },
  { value: 'slash', label: '31/12/2026' },
  { value: 'iso', label: '2026-12-31' },
] as const
const weekOptions = [
  { value: 'monday', label: 'Monday' },
  { value: 'sunday', label: 'Sunday' },
] as const
const themeOptions = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
] as const

const currencyNote = computed(() =>
  settings.currency === 'KHR'
    ? `Converted at $1 = ៛${RIEL_PER_DOLLAR.toLocaleString('en-US')}`
    : 'Used for all amounts',
)
</script>

<template>
  <PageHeader title="Settings" description="Choose how Alaka looks and behaves." />

  <div class="grid max-w-180 gap-6">
    <SettingsGroup title="Preferences">
      <SettingRow v-slot="{ control }" title="Currency" :description="currencyNote">
        <BaseSelect
          v-model="settings.currency"
          v-bind="control"
          class="field-control w-42.5!"
          :options="currencyOptions"
        />
      </SettingRow>
      <SettingRow v-slot="{ control }" title="Date format" description="How dates are shown">
        <BaseSelect
          v-model="settings.dateFormat"
          v-bind="control"
          class="field-control w-42.5!"
          :options="dateOptions"
        />
      </SettingRow>
      <SettingRow v-slot="{ control }" title="Week starts on" description="Used in calendars">
        <BaseSelect
          v-model="settings.weekStart"
          v-bind="control"
          class="field-control w-42.5!"
          :options="weekOptions"
        />
      </SettingRow>
    </SettingsGroup>

    <SettingsGroup title="Appearance">
      <SettingRow title="Theme" description="Light, dark or match your device">
        <template #action>
          <SegmentedToggle
            :model-value="theme"
            class="bg-canvas!"
            shape="box"
            label="Theme"
            :options="themeOptions"
            @update:model-value="setTheme"
          />
        </template>
      </SettingRow>
    </SettingsGroup>

    <SettingsGroup title="Display">
      <SettingRow
        v-slot="{ control }"
        title="Compact tables"
        description="Fit more records on screen"
      >
        <ToggleSwitch v-model="settings.compactTables" v-bind="control" />
      </SettingRow>
    </SettingsGroup>

    <SettingsGroup title="Notifications">
      <SettingRow
        v-slot="{ control }"
        title="Daily reminder"
        description="Remind me to record spending"
      >
        <ToggleSwitch v-model="settings.dailyReminder" v-bind="control" />
      </SettingRow>
      <SettingRow
        v-slot="{ control }"
        title="Weekly summary"
        description="Email my income and expenses"
      >
        <ToggleSwitch v-model="settings.weeklySummary" v-bind="control" />
      </SettingRow>
      <SettingRow
        v-slot="{ control }"
        title="Security alerts"
        description="Email me about new sign-ins"
      >
        <ToggleSwitch v-model="settings.securityAlerts" v-bind="control" />
      </SettingRow>
    </SettingsGroup>

    <SettingsGroup title="Data">
      <SettingRow title="Export records" description="Download income and expenses">
        <template #action>
          <BaseButton :disabled="finance.status !== 'ready'" @click="openExport()">
            Export CSV
          </BaseButton>
        </template>
      </SettingRow>
      <SettingRow title="Categories" description="Add or edit categories">
        <template #action>
          <BaseButton :to="{ name: 'categories' }">Manage</BaseButton>
        </template>
      </SettingRow>
    </SettingsGroup>
  </div>
</template>
