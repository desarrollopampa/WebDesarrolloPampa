<script setup lang="ts">
import { computed, ref } from 'vue'
import { vReveal } from '@/composables/useReveal'
import { useProgresoScroll } from '@/composables/useEnVista'

type Parte = 'base' | 'logica' | 'conexiones'

const modos: { id: Parte; parte: string; titulo: string; texto: string; color: string }[] = [
  { id: 'base', parte: 'El tallo', titulo: 'La base', texto: 'Datos, usuarios, permisos y respaldos. Lo que sostiene el sistema y no se ve.', color: '#103B3F' },
  { id: 'logica', parte: 'El bowl', titulo: 'Tu lógica', texto: 'Los procesos, reglas y pantallas propias de tu negocio. La parte que se diseña para vos.', color: '#9CC33A' },
  { id: 'conexiones', parte: 'El pie', titulo: 'Las conexiones', texto: 'Facturación electrónica, cobros, WhatsApp, calendarios y los sistemas que ya usás.', color: '#5F8FDB' },
]

const actual = ref<Parte>('logica')
const fill = (id: Parte, color: string) => (actual.value === id ? color : '#DDE2DA')

const { progreso } = useProgresoScroll('plano', 0.9, 0.9)
const despiece = computed(() => 1 - progreso.value)

const DESPIECE: Record<Parte, { x: number; y: number; r: number }> = {
  base: { x: -5, y: -2, r: -7 },
  logica: { x: 6, y: -4, r: 9 },
  conexiones: { x: -3, y: 6, r: -12 },
}

const mover = (id: Parte) => {
  const d = DESPIECE[id]
  const e = despiece.value
  return { transform: `translate(${d.x * e}px, ${d.y * e}px) rotate(${d.r * e}deg)`, transformBox: 'fill-box' as const, transformOrigin: 'center' }
}

const PIEZAS = [
  { t: 'Tres', x: '-0.6em', y: '0', r: '-8deg' },
  { t: 'partes.', x: '0', y: '-0.7em', r: '6deg' },
  { t: 'Una', x: '0.6em', y: '0', r: '10deg' },
  { t: 'sola', x: '0', y: '0.7em', r: '-6deg' },
  { t: 'P.', x: '0.4em', y: '-0.4em', r: '-20deg' },
]
</script>

<template>
  <section id="como" data-tema="claro" class="bg-niebla py-24 sm:py-32">
    <div class="mx-auto grid max-w-[1440px] gap-12 px-4 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-12">
      <div ref="plano" class="relative mx-auto w-full max-w-[460px]">
        <svg viewBox="-6 -6 52 52" class="block h-auto w-full overflow-visible" role="img" aria-label="La P de Desarrollo Pampa dividida en las tres partes de un sistema">
          <defs>
            <pattern id="plano-grilla" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.22" fill="#4A5658" />
            </pattern>
          </defs>
          <rect x="-6" y="-6" width="52" height="52" fill="url(#plano-grilla)" :opacity="0.18 + despiece * 0.5" />

          <g :style="mover('base')">
            <g class="cursor-pointer" :class="{ flota: actual === 'base' }" @click="actual = 'base'">
              <rect x="0" y="0" width="12" height="25" rx="3" :fill="fill('base', '#103B3F')" class="transition-[fill] duration-500" />
            </g>
          </g>
          <g :style="mover('conexiones')">
            <g class="cursor-pointer" :class="{ flota: actual === 'conexiones' }" @click="actual = 'conexiones'">
              <rect
                x="0"
                y="28"
                width="12"
                height="12"
                rx="3"
                :fill="fill('conexiones', '#5F8FDB')"
                class="transition-all duration-500"
                :style="{ transform: actual === 'conexiones' ? 'translate(-2px, 2px)' : 'none' }"
              />
            </g>
          </g>
          <g :style="mover('logica')">
            <g class="cursor-pointer" :class="{ flota: actual === 'logica' }" @click="actual = 'logica'">
              <path
                d="M18 0H27.5A12.5 12.5 0 0 1 27.5 25H18A3 3 0 0 1 15 22V3A3 3 0 0 1 18 0Z"
                :fill="fill('logica', '#9CC33A')"
                class="transition-all duration-500"
                :style="{ transform: actual === 'logica' ? 'translate(2px, -2px)' : 'none' }"
              />
            </g>
          </g>

          <g
            class="pointer-events-none"
            font-family="IBM Plex Mono, monospace"
            font-size="1.35"
            letter-spacing="0.2"
            fill="#4A5658"
            stroke="#4A5658"
            stroke-width="0.12"
            :opacity="Math.max(0, despiece * 1.4 - 0.2)"
          >
            <line x1="-4" y1="-1" x2="-4" y2="-4.2" />
            <text x="-4" y="-4.8" stroke="none">01 BASE</text>
            <line x1="40" y1="20" x2="43" y2="23" />
            <text x="35" y="25" stroke="none">02 LÓGICA</text>
            <line x1="10" y1="45" x2="14" y2="45" />
            <text x="14.8" y="45.45" stroke="none">03 CONEXIONES</text>
          </g>
        </svg>
      </div>

      <div>
        <p v-reveal class="font-mono text-xs uppercase tracking-[0.18em] text-grafito-2">03 · Cómo se arma</p>
        <h2 v-reveal="80" class="mt-4 font-display text-[clamp(2.2rem,5vw,4.4rem)] font-bold leading-[0.95] tracking-[-0.03em] text-petroleo">
          <span class="sr-only">Tres partes. Una sola P.</span>
          <span aria-hidden="true"><template v-for="(pz, i) in PIEZAS" :key="pz.t"><span class="pieza" :style="{ '--x': pz.x, '--y': pz.y, '--r': pz.r, '--d': `${120 + i * 110}ms` }">{{ pz.t }}</span><br v-if="i === 1" /><template v-else-if="i < PIEZAS.length - 1">{{ ' ' }}</template></template></span>
        </h2>
        <p v-reveal="140" class="mt-5 max-w-[520px] text-lg text-grafito">
          Todo sistema que construimos tiene la misma anatomía que nuestro logo. Elegí una parte para ver qué incluye.
        </p>

        <div class="mt-10 grid gap-2" role="radiogroup" aria-label="Partes del sistema">
          <button
            v-for="(m, i) in modos"
            :key="m.id"
            type="button"
            role="radio"
            :aria-checked="actual === m.id"
            class="grid min-h-[88px] grid-cols-[48px_1fr] items-center gap-4 rounded-2xl px-5 py-4 text-left transition-colors"
            :class="actual === m.id ? 'bg-white ring-2 ring-petroleo' : 'bg-transparent ring-1 ring-grafito/12 hover:bg-white/70'"
            @click="actual = m.id"
          >
            <span class="font-mono text-sm text-grafito-2">0{{ i + 1 }}</span>
            <span>
              <span class="flex flex-wrap items-baseline gap-x-3">
                <span class="font-display text-2xl font-bold text-petroleo">{{ m.titulo }}</span>
                <span class="font-mono text-[11px] uppercase tracking-[0.14em] text-grafito-2">{{ m.parte }}</span>
              </span>
              <span class="mt-1 block text-grafito">{{ m.texto }}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
