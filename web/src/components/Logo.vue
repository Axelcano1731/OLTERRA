<script setup lang="ts">
// El ícono de Olterra (cuadro en degradado índigo con el símbolo en blanco) y el nombre.
import { useId } from 'vue'

import BrandSymbol from './BrandSymbol.vue'

defineProps<{ compact?: boolean }>()

// Cada logo con su propio degradado: con un id repetido el navegador usa el primero, y si ese
// logo está oculto (el encabezado del celular, en pantalla grande) el cuadro sale sin color.
const gradientId = `olterra-${useId()}`
</script>

<template>
  <span class="inline-flex items-center gap-2.5">
    <svg viewBox="0 0 64 64" class="size-8 shrink-0 text-white" aria-hidden="true">
      <defs>
        <linearGradient :id="gradientId" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stop-color="#1f3bef" />
          <stop offset=".5" stop-color="#4b5cf7" />
          <stop offset="1" stop-color="#948dfd" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" :fill="`url(#${gradientId})`" />
      <BrandSymbol />
    </svg>
    <span v-if="!compact" class="text-lg font-semibold tracking-tight">Olterra</span>
    <span v-else class="sr-only">Olterra</span>
  </span>
</template>
