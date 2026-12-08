<script setup lang="ts">
const { copy } = useLocale()
const { isOn, toggle } = useChristmasTheme()
</script>

<template>
  <!-- CSS shows the switch only in season and places the knob from html[data-christmas], so it is right before hydration. -->
  <button
    type="button"
    role="switch"
    class="christmas-switch"
    :title="copy.holidayDecorations"
    :aria-label="copy.holidayDecorations"
    :aria-checked="isOn === null ? undefined : isOn"
    :disabled="isOn === null"
    @click="toggle"
  >
    <AppIcon name="snowflake" />
  </button>
</template>
