<script setup lang="ts">
// El símbolo de Olterra, en el color del texto (currentColor), para usar dentro de un <svg> con
// rejilla de 64: el aro es el territorio y adentro va el splitter, la OLT a la izquierda
// repartiendo la fibra a tres ONU. Es la misma geometría de public/brand (docs/MARCA.md).
</script>

<template>
  <g>
    <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="32" cy="32" r="20.9" stroke-width="4.6" />
      <path
        d="M20.2 32H45.1M28 32C31.2 28.2 35.5 21.2 39.5 21.2H42.1M28 32C31.2 35.8 35.5 42.8 39.5 42.8H42.1"
        stroke-width="2.1"
      />
    </g>
    <g fill="currentColor">
      <circle cx="20.2" cy="32" r="4.6" />
      <circle cx="42.1" cy="21.2" r="3.4" />
      <circle cx="45.1" cy="32" r="3.7" />
      <circle cx="42.1" cy="42.8" r="3.4" />
    </g>
  </g>
</template>
