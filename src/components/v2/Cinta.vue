<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    frases: string[]
    fondo?: string
    texto?: string
    giro?: number
    reversa?: boolean
  }>(),
  { fondo: '#D6F46A', texto: '#103B3F', giro: -3, reversa: false },
)
const serie = [...props.frases, ...props.frases]

const pista = ref<HTMLElement | null>(null)
let animacion: Animation | null = null
let ultimoY = 0
let velocidad = 1
let raf = 0

const paso = () => {
  velocidad += (1 - velocidad) * 0.06
  if (animacion) animacion.playbackRate = velocidad
  raf = Math.abs(velocidad - 1) > 0.01 ? requestAnimationFrame(paso) : 0
  if (!raf && animacion) animacion.playbackRate = 1
}

const onScroll = () => {
  const y = window.scrollY
  const delta = Math.abs(y - ultimoY)
  ultimoY = y
  velocidad = Math.max(velocidad, Math.min(6, 1 + delta * 0.12))
  if (!raf) raf = requestAnimationFrame(paso)
}

onMounted(() => {
  animacion = pista.value?.getAnimations()[0] ?? null
  if (!animacion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ultimoY = window.scrollY
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  cancelAnimationFrame(raf)
})
</script>

<template>
  <div
    class="relative -mx-[5vw] overflow-hidden py-3.5"
    :style="{ background: fondo, color: texto, transform: `rotate(${giro}deg)` }"
    aria-hidden="true"
  >
    <div ref="pista" class="cinta-track flex w-max gap-10 whitespace-nowrap" :style="{ animationDirection: reversa ? 'reverse' : 'normal' }">
      <span v-for="(f, i) in serie" :key="i" class="flex items-center gap-10 font-mono text-sm font-medium uppercase tracking-[0.2em]">
        {{ f }}
        <svg width="16" height="16" viewBox="0 0 40 40"><rect width="12" height="25" rx="3" fill="currentColor" /><rect y="28" width="12" height="12" rx="3" fill="currentColor" /><path d="M18 0H27.5A12.5 12.5 0 0 1 27.5 25H18A3 3 0 0 1 15 22V3A3 3 0 0 1 18 0Z" fill="currentColor" /></svg>
      </span>
    </div>
  </div>
</template>
