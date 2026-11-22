<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import PMark from './PMark.vue'
import { vIman } from '@/composables/useIman'

const abierto = ref(false)
const compacto = ref(false)

const links = [
  { href: '#modulos', label: 'Proyectos' },
  { href: '#metodo', label: 'Cómo trabajamos' },
  { href: '#como', label: 'Cómo se arma' },
]

const progreso = ref(0)
const activa = ref<string | null>(null)
const lista = ref<HTMLElement | null>(null)
const pastilla = ref({ x: 0, w: 0 })
let io: IntersectionObserver | null = null

const medir = () => {
  const el = lista.value?.querySelector<HTMLElement>(`a[href="${activa.value}"]`)
  if (el) pastilla.value = { x: el.offsetLeft, w: el.offsetWidth }
}

const onScroll = () => {
  compacto.value = window.scrollY > 40
  const total = document.documentElement.scrollHeight - window.innerHeight
  progreso.value = total > 0 ? Math.min(1, window.scrollY / total) : 0
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', medir)
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) activa.value = `#${e.target.id}`
        else if (activa.value === `#${e.target.id}`) activa.value = null
      }
      nextTick(medir)
    },
    { rootMargin: '-45% 0px -50% 0px' },
  )
  for (const l of links) {
    const el = document.querySelector(l.href)
    if (el) io.observe(el)
  }
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', medir)
  io?.disconnect()
})
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
    <nav
      class="relative mx-auto flex max-w-[1440px] items-center justify-between gap-4 rounded-2xl px-4 py-2.5 text-niebla transition-[background-color,box-shadow] duration-300"
      :class="compacto ? 'bg-grafito/92 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.5)] backdrop-blur' : 'bg-transparent'"
      aria-label="Principal"
    >
      <a href="#inicio" class="flex items-center gap-2.5" aria-label="Desarrollo Pampa, inicio">
        <PMark :size="28" />
        <span class="font-display text-[15px] font-semibold leading-none tracking-tight">Desarrollo<br />Pampa</span>
      </a>

      <ul ref="lista" class="relative hidden items-center gap-1 md:flex">
        <li v-for="l in links" :key="l.href">
          <a
            :href="l.href"
            :aria-current="activa === l.href ? 'true' : undefined"
            class="rounded-lg px-3 py-2 text-sm transition-colors hover:text-lima"
            :class="activa === l.href ? 'text-niebla' : 'text-niebla/80'"
          >{{ l.label }}</a>
        </li>
        <span
          class="pointer-events-none absolute -bottom-0.5 left-0 h-[2px] rounded-full bg-lima transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
          :style="{ width: `${pastilla.w - 24}px`, transform: `translateX(${pastilla.x + 12}px)`, opacity: activa ? 1 : 0 }"
          aria-hidden="true"
        ></span>
      </ul>

      <div class="flex items-center gap-2">
        <a
          v-iman="0.25"
          href="#presupuesto"
          class="hidden min-h-11 items-center rounded-xl bg-lima px-4 font-display text-sm font-semibold text-petroleo sm:inline-flex"
        >
          Pedí presupuesto
        </a>
        <button
          type="button"
          class="inline-flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-niebla/25 md:hidden"
          :aria-expanded="abierto"
          aria-controls="menu-movil"
          aria-label="Abrir menú"
          @click="abierto = !abierto"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path v-if="!abierto" d="M4 7h16M4 12h16M4 17h10" />
            <path v-else d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <span
        class="pointer-events-none absolute inset-x-4 bottom-0 h-px origin-left bg-lima/70 transition-opacity duration-300"
        :style="{ transform: `scaleX(${progreso})`, opacity: compacto ? 1 : 0 }"
        aria-hidden="true"
      ></span>
    </nav>

    <div
      v-if="abierto"
      id="menu-movil"
      class="mx-auto mt-2 max-w-[1440px] rounded-2xl bg-grafito p-3 text-niebla md:hidden"
    >
      <a
        v-for="l in [...links, { href: '#presupuesto', label: 'Pedí presupuesto' }]"
        :key="l.href"
        :href="l.href"
        class="flex min-h-12 items-center rounded-xl px-3 font-display text-lg"
        @click="abierto = false"
      >{{ l.label }}</a>
    </div>
  </header>
</template>
