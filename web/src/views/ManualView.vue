<script setup lang="ts">
import {
  ArrowRight,
  Bell,
  BookA,
  GitCompareArrows,
  House,
  IdCard,
  Layers,
  LayoutTemplate,
  MapPin,
  PlugZap,
  Printer,
  Rocket,
  ScrollText,
  Search,
  SearchX,
  Server,
  UserCog,
  Users,
  Waypoints,
  Wrench,
} from '@lucide/vue'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import AlertBox from '@/components/AlertBox.vue'
import EmptyState from '@/components/EmptyState.vue'
import ManualText from '@/components/ManualText.vue'
import PageHeader from '@/components/PageHeader.vue'
import { FREQUENT, searchManual, topicAnchor, type ManualChapter } from '@/lib/manual'
import { can } from '@/session'

const ICONS: Record<string, Component> = {
  empezar: Rocket,
  inicio: House,
  clientes: Users,
  ficha: IdCard,
  autorizar: PlugZap,
  alarmas: Bell,
  mapa: MapPin,
  olt: Server,
  tunel: Waypoints,
  planes: LayoutTemplate,
  usuarios: UserCog,
  conciliacion: GitCompareArrows,
  bitacora: ScrollText,
  marcas: Layers,
  problemas: Wrench,
  glosario: BookA,
}

const route = useRoute()
const router = useRouter()

const query = ref('')
const visible = computed(() => searchManual(query.value))
const searching = computed(() => query.value.trim() !== '')
const found = computed(() => visible.value.reduce((sum, chapter) => sum + chapter.topics.length, 0))

function allowed(chapter: ManualChapter): boolean {
  return !chapter.scope || can(chapter.scope)
}

// Ir a un capítulo o tema: queda en la URL (#clientes) para poder compartir el enlace.
function go(id: string): void {
  active.value = id.split('-')[0] ?? id
  if (route.hash === `#${id}`) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } else {
    void router.replace({ hash: `#${id}` })
  }
}

// El capítulo que se está leyendo, resaltado en el índice.
const active = ref('')
let observer: IntersectionObserver | undefined
function observe(): void {
  observer?.disconnect()
  if (typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) active.value = entry.target.id
    },
    { rootMargin: '-15% 0px -75% 0px' },
  )
  for (const chapter of visible.value) {
    const element = document.getElementById(chapter.id)
    if (element) observer.observe(element)
  }
}
watch(visible, () => void nextTick(observe))
onMounted(() => {
  observe()
  // Al llegar con #capítulo desde el botón Ayuda de otra pantalla.
  if (route.hash) document.getElementById(route.hash.slice(1))?.scrollIntoView({ block: 'start' })
})
onBeforeUnmount(() => observer?.disconnect())

async function print(): Promise<void> {
  query.value = ''
  await nextTick()
  window.print()
}
</script>

<template>
  <PageHeader
    title="Manual de uso"
    description="Cómo se usa Olterra, pantalla por pantalla. Busca lo que necesitas o ve directo a un capítulo del índice."
  >
    <template #actions>
      <button type="button" class="btn-secondary print:hidden" @click="print">
        <Printer class="size-4" />
        Imprimir o guardar en PDF
      </button>
    </template>
  </PageHeader>

  <div class="mb-6 print:hidden">
    <label class="relative block">
      <span class="sr-only">Buscar en el manual</span>
      <Search
        class="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted"
      />
      <input
        v-model="query"
        type="search"
        class="input py-3 pl-11 text-base"
        placeholder="¿Qué quieres hacer? Por ejemplo: cambiar el wifi, señal baja, agregar OLT"
      />
    </label>
    <p v-if="searching" class="mt-2 text-sm text-muted">
      {{ found === 1 ? '1 tema' : `${found} temas` }} con «{{ query.trim() }}».
      <button type="button" class="font-medium text-accent hover:underline" @click="query = ''">
        Ver todo el manual
      </button>
    </p>
  </div>

  <section v-if="!searching" class="card mb-6 p-5 print:hidden" aria-labelledby="frecuentes">
    <h2 id="frecuentes" class="mb-3 text-sm font-semibold text-ink">Lo que más se busca</h2>
    <div class="flex flex-wrap gap-2">
      <button
        v-for="item in FREQUENT"
        :key="item.target"
        type="button"
        class="rounded-full border border-line bg-subtle px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent"
        @click="go(item.target)"
      >
        {{ item.label }}
      </button>
    </div>
  </section>

  <div class="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
    <nav v-if="visible.length" aria-label="Índice del manual" class="mb-6 print:hidden lg:mb-0">
      <div class="lg:sticky lg:top-6">
        <p class="mb-2 px-2 text-xs font-semibold tracking-wider text-muted uppercase">Índice</p>
        <ol class="flex gap-1 overflow-x-auto pb-2 lg:block lg:space-y-0.5 lg:overflow-visible">
          <li v-for="chapter in visible" :key="chapter.id" class="shrink-0">
            <button
              type="button"
              :aria-current="active === chapter.id ? 'location' : undefined"
              :class="[
                'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm whitespace-nowrap transition-colors lg:whitespace-normal',
                active === chapter.id
                  ? 'bg-accent-soft font-medium text-accent'
                  : 'text-muted hover:bg-subtle hover:text-ink',
              ]"
              @click="go(chapter.id)"
            >
              <component :is="ICONS[chapter.id] ?? BookA" class="size-4 shrink-0" />
              {{ chapter.title }}
            </button>
          </li>
        </ol>
      </div>
    </nav>

    <div class="min-w-0 space-y-6 lg:col-start-2">
      <EmptyState
        v-if="!visible.length"
        :icon="SearchX"
        title="No encontramos eso en el manual"
        text="Prueba con otra palabra, por ejemplo: wifi, señal, alta, clave, mapa o alarma."
      >
        <button type="button" class="btn-secondary" @click="query = ''">Ver todo el manual</button>
      </EmptyState>

      <section
        v-for="chapter in visible"
        :id="chapter.id"
        :key="chapter.id"
        class="card scroll-mt-20 p-5 sm:p-6 print:border-0 print:p-0"
      >
        <header
          class="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4"
        >
          <div class="flex min-w-0 items-start gap-3">
            <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft">
              <component :is="ICONS[chapter.id] ?? BookA" class="size-5 text-accent" />
            </span>
            <div class="min-w-0">
              <h2 class="text-lg font-semibold text-ink">{{ chapter.title }}</h2>
              <p class="text-sm text-muted">{{ chapter.summary }}</p>
            </div>
          </div>
          <RouterLink
            v-if="chapter.open && allowed(chapter)"
            :to="{ name: chapter.open.name }"
            class="btn-secondary print:hidden"
          >
            {{ chapter.open.label }}
            <ArrowRight class="size-4" />
          </RouterLink>
        </header>

        <div class="space-y-7">
          <article
            v-for="topic in chapter.topics"
            :id="topicAnchor(chapter, topic)"
            :key="topic.id"
            class="scroll-mt-20 print:break-inside-avoid"
          >
            <h3 class="mb-2.5 font-semibold text-ink">{{ topic.title }}</h3>
            <div class="space-y-3 text-sm leading-relaxed text-ink/85">
              <template v-for="(block, index) in topic.blocks" :key="index">
                <p v-if="block.kind === 'p'"><ManualText :text="block.text" /></p>
                <ol v-else-if="block.kind === 'steps'" class="space-y-2.5">
                  <li v-for="(item, n) in block.items" :key="n" class="flex gap-3">
                    <span
                      class="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-accent"
                    >
                      {{ n + 1 }}
                    </span>
                    <span class="min-w-0 pt-0.5"><ManualText :text="item" /></span>
                  </li>
                </ol>
                <ul
                  v-else-if="block.kind === 'list'"
                  class="list-disc space-y-1.5 pl-5 marker:text-muted"
                >
                  <li v-for="(item, n) in block.items" :key="n"><ManualText :text="item" /></li>
                </ul>
                <AlertBox v-else-if="block.kind === 'tip'" tone="success" title="Consejo">
                  <ManualText :text="block.text" />
                </AlertBox>
                <AlertBox v-else-if="block.kind === 'warn'" tone="warning" title="Cuidado">
                  <ManualText :text="block.text" />
                </AlertBox>
                <div v-else class="overflow-x-auto rounded-lg border border-line">
                  <table class="w-full text-sm">
                    <thead class="table-head">
                      <tr>
                        <th
                          v-for="title in block.head"
                          :key="title"
                          scope="col"
                          class="px-3 py-2 whitespace-nowrap"
                        >
                          {{ title }}
                        </th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-line">
                      <tr v-for="(row, r) in block.rows" :key="r">
                        <td
                          v-for="(cell, c) in row"
                          :key="c"
                          :class="['px-3 py-2 align-top', c === 0 ? 'font-medium text-ink' : '']"
                        >
                          <ManualText :text="cell" />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>
            </div>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>
