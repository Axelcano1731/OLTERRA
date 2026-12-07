<script setup lang="ts">
import { CircleHelp } from '@lucide/vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { chapterForRoute } from '@/lib/manualHelp'

// "Ayuda": abre la parte del manual que explica la pantalla en la que estás.
const route = useRoute()
const chapter = computed(() => chapterForRoute(String(route.name ?? '')))
</script>

<template>
  <RouterLink
    v-if="chapter"
    :to="{ name: 'manual', hash: `#${chapter.id}` }"
    class="btn-ghost text-sm text-muted print:hidden"
    :title="`Cómo se usa: ${chapter.title}`"
  >
    <CircleHelp class="size-4" />
    Ayuda
  </RouterLink>
</template>
