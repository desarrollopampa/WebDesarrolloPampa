<script setup lang="ts">
import { AGENCY_CONFIG } from '@/config/agency'
import PMark from './PMark.vue'
import { ref } from 'vue'
import { movimientoReducido, useEnVista } from '@/composables/useEnVista'

const anio = new Date().getFullYear()
const LETRAS = 'Pampa'.split('')
const PROFUNDIDAD = [0.6, 1.4, 0.9, 1.8, 1.1, 2.2]
const { visto: amanece } = useEnVista('horizonte', 0.2)
const px = ref(0)
const reducido = movimientoReducido()

const onMove = (e: PointerEvent) => {
  if (reducido || e.pointerType !== 'mouse') return
  px.value = (e.clientX / window.innerWidth - 0.5) * 2
}
</script>

<template>
  <footer class="overflow-hidden bg-petroleo text-niebla" @pointermove="onMove" @pointerleave="px = 0">
    <div class="mx-auto grid max-w-[1440px] gap-10 px-4 pt-20 sm:grid-cols-3 sm:px-8 lg:px-12">
      <div>
        <p class="font-mono text-[11px] uppercase tracking-[0.16em] text-cielo">Escribinos</p>
        <a :href="AGENCY_CONFIG.buildWhatsAppUrl('Hola, les escribo desde la web de Desarrollo Pampa.')" target="_blank" rel="noopener" class="mt-3 block font-display text-xl hover:text-lima">WhatsApp</a>
        <a :href="`mailto:${AGENCY_CONFIG.email}`" class="mt-1 block break-all text-niebla/80 hover:text-lima">{{ AGENCY_CONFIG.email }}</a>
      </div>
      <div>
        <p class="font-mono text-[11px] uppercase tracking-[0.16em] text-cielo">Dónde estamos</p>
        <p class="mt-3 font-display text-xl">{{ AGENCY_CONFIG.location }}</p>
        <p class="mt-1 text-niebla/80">Trabajamos con negocios de todo el país.</p>
      </div>
      <div>
        <p class="font-mono text-[11px] uppercase tracking-[0.16em] text-cielo">Qué construimos</p>
        <ul class="mt-3 grid grid-cols-2 gap-1 text-niebla/80">
          <li><a href="#modulos" class="hover:text-lima">Ventas</a></li>
          <li><a href="#modulos" class="hover:text-lima">Agenda</a></li>
          <li><a href="#modulos" class="hover:text-lima">Gestión</a></li>
          <li><a href="#modulos" class="hover:text-lima">Procesos propios</a></li>
        </ul>
      </div>
    </div>

    <div
      ref="horizonte"
      class="mx-auto mt-20 flex max-w-[1440px] items-end gap-[2vw] px-4 sm:px-8 lg:px-12"
      :class="{ amanece }"
      :style="{ '--px': px }"
      aria-hidden="true"
    >
      <span class="sol shrink-0" style="--i: 0">
        <span class="capa" :style="{ '--k': PROFUNDIDAD[0] }"><PMark :size="200" class="h-[17vw] w-[17vw] translate-y-[18%]" /></span>
      </span>
      <span class="flex translate-y-[22%] font-display text-[19vw] font-bold leading-[0.8] tracking-[-0.06em]">
        <span v-for="(c, i) in LETRAS" :key="i" class="sol" :style="{ '--i': i + 1 }">
          <span class="capa" :style="{ '--k': PROFUNDIDAD[i + 1] }">{{ c }}</span>
        </span>
      </span>
    </div>
    <div class="horizonte relative bg-petroleo" :class="{ amanece }">
      <p class="mx-auto max-w-[1440px] px-4 py-5 font-mono text-[11px] uppercase tracking-[0.14em] text-niebla/70 sm:px-8 lg:px-12">
        © {{ anio }} {{ AGENCY_CONFIG.name }} · Software a medida
      </p>
    </div>
  </footer>
</template>
