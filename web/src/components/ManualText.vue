<script setup lang="ts">
import { computed } from 'vue'

import { inline } from '@/lib/manual'

// Un texto del manual con sus **negritas**, sin v-html.
const props = defineProps<{ text: string }>()
const pieces = computed(() => inline(props.text))
</script>

<template>
  <template v-for="(piece, index) in pieces" :key="index">
    <strong v-if="piece.strong" class="font-semibold text-ink">{{ piece.text }}</strong>
    <template v-else>{{ piece.text }}</template>
  </template>
</template>
