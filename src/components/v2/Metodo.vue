<script setup lang="ts">
import { ref } from 'vue'
import PMark from './PMark.vue'
import Cinta from './Cinta.vue'
import { vReveal } from '@/composables/useReveal'
import { vInclinar } from '@/composables/useInclinar'
import { useProgresoScroll } from '@/composables/useEnVista'

const valores = [
  { t: 'Relevamos tu operación', d: 'Entendemos el proceso real, no el ideal, y acordamos qué tiene que resolver el sistema.' },
  { t: 'Diseñamos y validamos con tu equipo', d: 'Entregas cortas que revisan quienes lo van a usar. Los ajustes se resuelven sobre la marcha.' },
  { t: 'Lo ponemos en marcha y lo evolucionamos', d: 'Migración de datos, capacitación y soporte directo con quien desarrolló el sistema.' },
]

const mesa = [
  { nombre: 'Matias Rivarola', rol: '[Rol en el equipo]', foto: '/equipo/matias.webp', tallo: '#F4F6F0', bowl: '#D6F46A', pie: '#A9C8F5' },
  { nombre: 'Ismael Rivarola', rol: '[Rol en el equipo]', foto: '/equipo/ismael.webp', tallo: '#F4F6F0', bowl: '#A9C8F5', pie: '#F4A27C' },
]
const sinFoto = ref<Set<number>>(new Set())
const fotoFallo = (i: number) => {
  sinFoto.value = new Set(sinFoto.value).add(i)
}
const mostrarEquipo = false
const encendido = ref<number | null>(null)
const { progreso } = useProgresoScroll('linea', 0.8, 0.5)
const alcanzado = (i: number) => progreso.value >= (i + 0.15) / valores.length
</script>

<template>
  <section id="metodo" class="relative overflow-hidden bg-petroleo pb-28 pt-10 text-niebla sm:pb-36">
    <div class="pointer-events-none flex flex-col gap-0 pt-6">
      <Cinta :frases="['Software a medida', 'Hablás con quien lo desarrolla', 'Diseñado módulo por módulo', 'Córdoba, Argentina']" />
      <Cinta
        :frases="['Relevamiento', 'Diseño', 'Desarrollo', 'Puesta en marcha', 'Evolución']"
        fondo="#A9C8F5"
        :giro="2"
        reversa
        class="-mt-3"
      />
    </div>

    <div class="mx-auto mt-24 max-w-[1440px] px-4 sm:px-8 lg:px-12">
      <p v-reveal class="font-mono text-xs uppercase tracking-[0.18em] text-cielo">02 · Cómo trabajamos</p>
      <h2 v-reveal="80" class="mt-5 max-w-[1100px] font-display text-[clamp(2.4rem,6.2vw,5.6rem)] font-bold leading-[0.95] tracking-[-0.035em]">
        No vendemos <span class="tachado">sistemas enlatados</span>.
        <span class="sello-p inline-flex translate-y-[0.08em] align-baseline"><PMark :size="64" class="h-[0.8em] w-[0.8em]" /></span>
        Construimos <span class="resalta">el tuyo</span>.
      </h2>

      <div class="mt-14 grid gap-12 lg:grid-cols-[1.1fr_1fr]">
        <p v-reveal class="max-w-[620px] text-xl leading-relaxed text-niebla/85">
          Antes de escribir código recorremos tu operación de punta a punta: quién carga qué, dónde se traba el trabajo y qué tareas se repiten. Con eso definimos el alcance y construimos sobre módulos ya probados, para que a medida no signifique empezar de cero ni esperar meses.
        </p>

        <ol ref="linea" class="relative grid gap-9">
          <span class="absolute bottom-3 left-[15px] top-3 w-px bg-niebla/15" aria-hidden="true">
            <span class="absolute inset-0 origin-top bg-lima" :style="{ transform: `scaleY(${progreso})` }"></span>
          </span>
          <li
            v-for="(v, i) in valores"
            :key="v.t"
            class="relative grid grid-cols-[32px_1fr] gap-x-5 transition-opacity duration-500"
            :class="alcanzado(i) ? 'opacity-100' : 'opacity-40'"
          >
            <span
              class="flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs ring-1 transition-[background-color,color,transform,box-shadow] duration-500"
              :class="alcanzado(i) ? 'scale-110 bg-lima text-petroleo ring-lima shadow-[0_0_0_6px_rgba(214,244,106,0.12)]' : 'bg-petroleo text-niebla/70 ring-niebla/25'"
            >0{{ i + 1 }}</span>
            <div class="pt-1">
              <h3 class="font-display text-xl font-semibold">{{ v.t }}</h3>
              <p class="mt-1 text-niebla/75">{{ v.d }}</p>
            </div>
          </li>
        </ol>
      </div>

      <div v-if="mostrarEquipo" class="mt-24">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h3 v-reveal class="font-display text-3xl font-bold tracking-tight sm:text-4xl">El equipo</h3>
          <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-niebla/70">Quién hace qué</p>
        </div>
        <ul class="mt-6 grid max-w-[920px] gap-3 sm:grid-cols-2">
          <li
            v-for="(m, i) in mesa"
            :key="m.nombre"
            v-reveal="i * 100"
            v-inclinar
            tabindex="0"
            class="group relative flex flex-col overflow-hidden rounded-[22px] bg-petroleo-2 ring-1 ring-niebla/10 transition-colors hover:bg-petroleo-3 focus:bg-petroleo-3"
            @mouseenter="encendido = i"
            @mouseleave="encendido = null"
            @focus="encendido = i"
            @blur="encendido = null"
          >
            <div class="relative aspect-[4/5] overflow-hidden bg-petroleo-3">
              <img
                v-if="!sinFoto.has(i)"
                :src="m.foto"
                :alt="`Foto de ${m.nombre}`"
                loading="lazy"
                decoding="async"
                width="800"
                height="1000"
                class="h-full w-full object-cover grayscale transition duration-700 group-hover:scale-[1.03] group-hover:grayscale-0 group-focus:grayscale-0"
                @error="fotoFallo(i)"
              />
              <div v-else class="flex h-full items-center justify-center">
                <PMark
                  :size="140"
                  class="transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105"
                  :tallo="encendido === i ? m.tallo : '#1E5A5E'"
                  :bowl="encendido === i ? m.bowl : '#245F63'"
                  :pie="encendido === i ? m.pie : '#1E5A5E'"
                />
              </div>
              <span class="absolute left-4 top-4 rounded-xl bg-petroleo/90 p-2 ring-1 ring-niebla/10">
                <PMark :size="22" :tallo="m.tallo" :bowl="m.bowl" :pie="m.pie" />
              </span>
            </div>
            <div class="p-6">
              <p class="font-display text-2xl font-semibold">{{ m.nombre }}</p>
              <p class="mt-1 text-niebla/70">{{ m.rol }}</p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
