<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, type Component } from 'vue'
import { LOTES, type Lote, type LoteId } from '@/data/lotes'
import { useSeleccion } from '@/composables/useSeleccion'
import { movimientoReducido } from '@/composables/useEnVista'
import DemoTienda from './demos/DemoTienda.vue'
import DemoTurnos from './demos/DemoTurnos.vue'
import DemoTaller from './demos/DemoTaller.vue'
import DemoMedida from './demos/DemoMedida.vue'

const DEMOS: Record<LoteId, Component> = {
  tienda: DemoTienda,
  turnos: DemoTurnos,
  taller: DemoTaller,
  medida: DemoMedida,
}

const { pedirLote } = useSeleccion()

const pista = ref<HTMLElement | null>(null)
const tarjetas = ref<HTMLElement[]>([])
const pos = ref(0)
const actual = computed(() => Math.min(LOTES.length - 1, Math.max(0, Math.round(pos.value))))
const tocado = ref(false)

const fondo = (l: Lote) => (l.id === 'medida' ? '#E6EAE1' : l.color)
const surcos = (l: Lote) => ({
  backgroundColor: fondo(l),
  backgroundImage: `repeating-linear-gradient(${l.angulo + 90}deg, rgba(16,59,63,0.07) 0 3px, transparent 3px 13px)`,
})
const host = (l: Lote) => (l.project.liveUrl ? new URL(l.project.liveUrl).host : l.project.slug)
const relleno = (i: number) => Math.max(0, Math.min(1, pos.value - i + 1))

let raf = 0
const medir = () => {
  raf = 0
  const el = pista.value
  const a = tarjetas.value[0]
  const b = tarjetas.value[1]
  if (!el || !a || !b) return
  const paso = b.offsetLeft - a.offsetLeft
  if (paso > 0) pos.value = el.scrollLeft / paso
}
const onScroll = () => {
  if ((pista.value?.scrollLeft ?? 0) > 8) tocado.value = true
  if (!raf) raf = requestAnimationFrame(medir)
}

const ir = (i: number) => {
  const el = pista.value
  const t = tarjetas.value[i]
  if (!el || !t) return
  el.scrollTo({
    left: t.offsetLeft - (el.clientWidth - t.offsetWidth) / 2,
    behavior: movimientoReducido() ? 'auto' : 'smooth',
  })
}

const hoja = ref<HTMLDialogElement | null>(null)
const abierto = ref<LoteId | null>(null)
const loteAbierto = computed(() => LOTES.find((l) => l.id === abierto.value) ?? null)

const abrir = async (id: LoteId) => {
  abierto.value = id
  await nextTick()
  hoja.value?.showModal()
  document.documentElement.style.overflow = 'hidden'
}
const cerrar = () => hoja.value?.close()
const alCerrar = () => {
  document.documentElement.style.overflow = ''
  abierto.value = null
}
const clickFondo = (ev: MouseEvent) => {
  if (ev.target === hoja.value) cerrar()
}
const quiero = (id: LoteId) => {
  cerrar()
  pedirLote(id)
}

onMounted(() => {
  medir()
  window.addEventListener('resize', onScroll)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', onScroll)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <div class="mt-10">
    <div class="flex items-center gap-3 px-4 sm:px-8">
      <span class="font-mono text-xs tabular-nums text-grafito-2" aria-live="polite">
        <span class="text-petroleo">{{ String(actual + 1).padStart(2, '0') }}</span> / {{ String(LOTES.length).padStart(2, '0') }}
      </span>
      <div class="flex flex-1 gap-1.5" role="group" aria-label="Elegir proyecto">
        <button
          v-for="(l, i) in LOTES"
          :key="l.id"
          type="button"
          class="relative flex h-11 flex-1 items-center"
          :aria-label="`Ver ${l.marca}`"
          :aria-current="actual === i ? 'true' : undefined"
          @click="ir(i)"
        >
          <span class="block h-1.5 w-full overflow-hidden rounded-full bg-grafito/10">
            <span
              class="block h-full origin-left rounded-full"
              :style="{ transform: `scaleX(${relleno(i)})`, background: l.id === 'medida' ? '#103B3F' : l.colorTexto }"
            ></span>
          </span>
        </button>
      </div>
      <div class="flex gap-1.5">
        <button
          type="button"
          class="flex h-11 w-11 items-center justify-center rounded-full bg-white text-petroleo ring-1 ring-grafito/10 transition-opacity disabled:opacity-35"
          aria-label="Proyecto anterior"
          :disabled="actual === 0"
          @click="ir(actual - 1)"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <button
          type="button"
          class="flex h-11 w-11 items-center justify-center rounded-full bg-petroleo text-niebla transition-opacity disabled:opacity-35"
          aria-label="Proyecto siguiente"
          :disabled="actual === LOTES.length - 1"
          @click="ir(actual + 1)"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
        </button>
      </div>
    </div>

    <ul
      ref="pista"
      class="pista relative mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[10vw] pb-6 pt-2 sm:px-[calc(50vw-210px)]"
      aria-label="Proyectos"
      @scroll.passive="onScroll"
    >
      <li
        v-for="(l, i) in LOTES"
        :key="l.id"
        ref="tarjetas"
        class="tarjeta w-[80vw] max-w-[420px] shrink-0 snap-center"
        :class="{ 'es-actual': actual === i }"
        :aria-label="`Proyecto ${i + 1} de ${LOTES.length}: ${l.marca}`"
      >
        <article class="flex h-full flex-col overflow-hidden rounded-[26px] bg-white shadow-[0_30px_60px_-36px_rgba(16,59,63,0.55)] ring-1 ring-grafito/10">
          <div class="relative px-5 pt-5" :style="surcos(l)">
            <div class="flex items-start justify-between gap-3">
              <p class="font-mono text-[11px] uppercase tracking-[0.16em] text-petroleo/75">Proyecto {{ l.numero }} · {{ l.nombre }}</p>
              <span v-if="l.project.liveUrl" class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-petroleo px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-niebla">
                <span class="punto-vivo h-1.5 w-1.5 rounded-full bg-lima" aria-hidden="true"></span>
                En línea
              </span>
            </div>
            <p class="mt-3 font-display text-[2.1rem] font-bold leading-[0.95] tracking-[-0.03em] text-petroleo">{{ l.marca }}</p>
            <p class="mt-1.5 text-sm text-petroleo/80">{{ l.rubro }}</p>

            <div class="telefono relative mx-auto mt-5 w-[82%] rounded-t-[30px] bg-petroleo px-2 pt-2 shadow-[0_-12px_30px_-16px_rgba(16,59,63,0.6)]">
              <span class="absolute left-1/2 top-[13px] z-10 h-[5px] w-14 -translate-x-1/2 rounded-full bg-petroleo-3" aria-hidden="true"></span>
              <div class="relative h-[260px] overflow-hidden rounded-t-[23px] bg-white">
                <div class="pantalla pointer-events-none w-[133.34%] origin-top-left scale-75 pt-4" inert aria-hidden="true">
                  <component :is="DEMOS[l.id]" />
                </div>
                <span class="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/95 to-transparent" aria-hidden="true"></span>
                <button
                  type="button"
                  class="absolute inset-0 flex items-end justify-center pb-4"
                  :aria-label="`Probar la demo de ${l.marca}`"
                  @click="abrir(l.id)"
                >
                  <span class="boton-probar inline-flex min-h-11 items-center gap-2 rounded-full bg-petroleo px-4 font-display text-sm font-semibold text-niebla shadow-lg">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" /></svg>
                    Tocá para probarlo
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div class="flex flex-1 flex-col p-5">
            <h3 class="font-display text-xl font-bold leading-tight tracking-tight text-petroleo">{{ l.titulo }}</h3>
            <ul class="mt-3 space-y-2">
              <li v-for="r in l.resuelve" :key="r" class="flex gap-2.5 text-[15px] leading-snug text-grafito">
                <svg width="16" height="16" viewBox="0 0 40 40" class="mt-0.5 shrink-0" aria-hidden="true"><path d="M18 0H27.5A12.5 12.5 0 0 1 27.5 25H18A3 3 0 0 1 15 22V3A3 3 0 0 1 18 0Z" :fill="l.id === 'medida' ? '#103B3F' : l.colorTexto" /></svg>
                {{ r }}
              </li>
            </ul>

            <div class="mt-auto grid grid-cols-2 gap-2 pt-6">
              <button
                type="button"
                class="inline-flex min-h-12 items-center justify-center rounded-xl bg-petroleo px-3 font-display text-[15px] font-semibold text-niebla"
                @click="quiero(l.id)"
              >Quiero algo así</button>
              <a
                v-if="l.project.liveUrl"
                :href="l.project.liveUrl"
                target="_blank"
                rel="noopener"
                class="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-3 font-display text-[15px] font-semibold text-petroleo ring-1 ring-petroleo/25"
              >
                Ver en vivo
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg>
              </a>
            </div>
          </div>
        </article>
      </li>
    </ul>

    <p class="pista-ayuda px-4 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-grafito-2 transition-opacity duration-500 sm:px-8" :class="{ 'opacity-0': tocado }" aria-hidden="true">
      Deslizá para ver los demás proyectos <span class="flecha-ayuda inline-block">→</span>
    </p>

    <dialog
      ref="hoja"
      class="hoja m-0 mt-auto w-full max-w-none overflow-hidden rounded-t-[26px] bg-white p-0 text-grafito"
      :aria-label="loteAbierto ? `Demo de ${loteAbierto.marca}` : 'Demo'"
      @close="alCerrar"
      @click="clickFondo"
    >
      <div v-if="loteAbierto" class="flex max-h-[92svh] flex-col">
        <div class="flex items-center gap-3 border-b border-grafito/10 px-4 pb-3 pt-2" :style="{ background: fondo(loteAbierto) }">
          <div class="min-w-0 flex-1 pt-2">
            <span class="mx-auto mb-2 block h-1 w-10 rounded-full bg-petroleo/25" aria-hidden="true"></span>
            <p class="font-mono text-[10px] uppercase tracking-[0.16em] text-petroleo/75">Demo con datos de prueba</p>
            <p class="truncate font-display text-xl font-bold text-petroleo">{{ loteAbierto.marca }} <span class="font-medium text-petroleo/70">· {{ loteAbierto.nombre }}</span></p>
          </div>
          <button type="button" class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-petroleo text-niebla" aria-label="Cerrar demo" @click="cerrar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div class="flex items-center gap-2 border-b border-grafito/10 bg-niebla px-4 py-2">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-grafito-2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
          <span class="truncate font-mono text-[11px] text-grafito-2">{{ host(loteAbierto) }}</span>
        </div>
        <div class="flex-1 overflow-y-auto overscroll-contain">
          <component :is="DEMOS[loteAbierto.id]" />
          <p class="px-4 pt-4 text-[15px] leading-relaxed text-grafito">{{ loteAbierto.promesa }}</p>
          <p class="px-4 pb-4 pt-2 font-mono text-[11px] text-grafito-2">Réplica de la interfaz real · {{ loteAbierto.rubro }}</p>
        </div>
        <div class="grid grid-cols-2 gap-2 border-t border-grafito/10 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button type="button" class="inline-flex min-h-12 items-center justify-center rounded-xl bg-lima px-3 font-display font-semibold text-petroleo" @click="quiero(loteAbierto.id)">Quiero algo así</button>
          <a
            v-if="loteAbierto.project.liveUrl"
            :href="loteAbierto.project.liveUrl"
            target="_blank"
            rel="noopener"
            class="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-3 font-display font-semibold text-petroleo ring-1 ring-petroleo/25"
          >Ver sitio real</a>
        </div>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.pista {
  scrollbar-width: none;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
}
.pista::-webkit-scrollbar {
  display: none;
}
.tarjeta {
  transition:
    transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.5s ease;
  transform: scale(0.94);
  opacity: 0.55;
}
.tarjeta.es-actual {
  transform: none;
  opacity: 1;
}
.tarjeta .telefono {
  transition: transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
  transform: translateY(18px);
}
.tarjeta.es-actual .telefono {
  transform: none;
}
.boton-probar {
  animation: latir-boton 2.4s ease-in-out infinite;
}
@keyframes latir-boton {
  0%, 100% { box-shadow: 0 0 0 0 rgba(16, 59, 63, 0.35); }
  50% { box-shadow: 0 0 0 10px rgba(16, 59, 63, 0); }
}
.punto-vivo {
  animation: vivo 1.6s ease-in-out infinite;
}
@keyframes vivo {
  50% { opacity: 0.3; }
}
.flecha-ayuda {
  animation: empujar 1.4s ease-in-out infinite;
}
@keyframes empujar {
  50% { transform: translateX(5px); }
}
.hoja {
  max-height: 92svh;
}
.hoja[open] {
  animation: subir 0.42s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.hoja::backdrop {
  background: rgba(16, 59, 63, 0.55);
  backdrop-filter: blur(3px);
}
@keyframes subir {
  from { transform: translateY(100%); }
}
@media (prefers-reduced-motion: reduce) {
  .tarjeta, .tarjeta .telefono { transition: none; }
  .boton-probar, .punto-vivo, .flecha-ayuda, .hoja[open] { animation: none; }
}
</style>
