<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'

import type { OnuStatus } from '@/api'
import { onuName } from '@/lib/monitoring'

import AlertBox from './AlertBox.vue'

// La OLT no deja el mismo serial dos veces: si esta ONU nueva ya está registrada en otra
// posición, se dice antes de autorizar y qué va a hacer Olterra ("la MAC repetida", 2026-12-10).
defineProps<{ oltId: string; registered: OnuStatus }>()
</script>

<template>
  <AlertBox
    :tone="registered.online ? 'danger' : 'warning'"
    :title="
      registered.online
        ? 'Esta ONU ya está en línea en esta OLT'
        : 'Esta ONU ya está registrada en esta OLT'
    "
  >
    <p>
      En el PON {{ registered.pon }}, posición {{ registered.onu }} ({{ onuName(registered) }},
      {{ registered.phase_label.toLowerCase() }}). La OLT no deja el mismo serial dos veces: por eso
      no la deja autorizar.
    </p>
    <p v-if="registered.online" class="mt-1">
      Allá está en línea, así que puede ser otra ONU con el serial repetido. Olterra no le quita el
      servicio a un cliente que navega: revísala en el sitio.
    </p>
    <p v-else class="mt-1">
      Ese registro no tiene servicio. Con <b>Mover aquí</b>, Olterra lo quita y autoriza la ONU en
      su nuevo lugar, en un solo paso.
    </p>
    <RouterLink
      :to="{
        name: 'onu',
        params: { olt: oltId, pon: String(registered.pon), onu: String(registered.onu) },
      }"
      class="mt-2 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
    >
      Ver ese registro
      <ArrowRight class="size-3.5" />
    </RouterLink>
  </AlertBox>
</template>
