<script setup lang="ts">
import { CHRISTMAS_THEME } from '~~/shared/christmas-theme/theme'
</script>

<template>
  <div class="site-layout">
    <SiteHeader />

    <div class="main-column">
      <PageTopbar />

      <main id="main" tabindex="-1">
        <slot />
      </main>

      <SiteFooter />
    </div>

    <!-- Every page and the error page use this layout, so the seasonal theme reaches all of them from here. -->
    <ChristmasDecorations v-if="CHRISTMAS_THEME.isActive" />
  </div>
</template>
