<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

type Modo = 'oculto' | 'base' | 'activo' | 'texto'

const habilitado = ref(false)
const modo = ref<Modo>('oculto')
const etiqueta = ref('')
const claro = ref(false)
const acento = ref<string | null>(null)
const presionado = ref(false)
const ondas = ref<{ id: number; x: number; y: number }[]>([])

const punto = ref<HTMLElement | null>(null)
const seguidor = ref<HTMLElement | null>(null)

const INTERACTIVOS = 'a[href],button,label,summary,select,[role="tab"],[role="radio"],[tabindex="0"],.cursor-pointer'
const TEXTO = 'input:not([type="radio"]):not([type="checkbox"]),textarea,[contenteditable="true"]'

let x = -100
let y = -100
let fx = -100
let fy = -100
let giro = 0
let raf = 0
let rafScroll = 0
let reducido = false
let ondaId = 0
let mqPuntero: MediaQueryList | null = null
let mqMovimiento: MediaQueryList | null = null

const colores = computed(() => {
  const base = claro.value
    ? { tallo: '#103B3F', bowl: '#5E7A12', pie: '#2F5FA8', texto: '#F4F6F0', borde: '#F4F6F0' }
    : { tallo: '#F4F6F0', bowl: '#D6F46A', pie: '#A9C8F5', texto: '#103B3F', borde: '#103B3F' }
  return acento.value ? { ...base, bowl: acento.value, texto: '#103B3F' } : base
})

const vars = computed(() => ({
  '--c-tallo': colores.value.tallo,
  '--c-bowl': colores.value.bowl,
  '--c-pie': colores.value.pie,
  '--c-texto': colores.value.texto,
  '--c-borde': colores.value.borde,
}))

const paso = () => {
  const k = reducido ? 1 : 0.2
  const dx = x - fx
  const dy = y - fy
  fx += dx * k
  fy += dy * k
  const objetivo = reducido ? 0 : Math.max(-24, Math.min(24, dx * 0.6))
  giro += (objetivo - giro) * 0.2
  if (seguidor.value) seguidor.value.style.transform = `translate3d(${fx}px, ${fy}px, 0) rotate(${giro}deg)`
  raf = Math.abs(dx) + Math.abs(dy) > 0.1 || Math.abs(giro) > 0.1 ? requestAnimationFrame(paso) : 0
}

const leer = (t: Element | null) => {
  if (!t) return
  if (t.closest(TEXTO)) {
    modo.value = 'texto'
    return
  }
  etiqueta.value = t.closest<HTMLElement>('[data-cursor-label]')?.dataset.cursorLabel ?? ''
  modo.value = t.closest(INTERACTIVOS) ? 'activo' : 'base'
  acento.value = t.closest<HTMLElement>('[data-cursor-color]')?.dataset.cursorColor ?? null
  claro.value = t.closest<HTMLElement>('[data-tema]')?.dataset.tema === 'claro'
}

const onMove = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return
  const primera = modo.value === 'oculto'
  x = e.clientX
  y = e.clientY
  if (primera) {
    fx = x
    fy = y
  }
  if (punto.value) punto.value.style.transform = `translate3d(${x}px, ${y}px, 0)`
  leer(e.target as Element)
  if (!raf) raf = requestAnimationFrame(paso)
}

const onScroll = () => {
  if (modo.value === 'oculto' || rafScroll) return
  rafScroll = requestAnimationFrame(() => {
    rafScroll = 0
    leer(document.elementFromPoint(x, y))
  })
}

const onDown = (e: PointerEvent) => {
  if (e.pointerType === 'mouse') presionado.value = true
}

const onUp = () => {
  presionado.value = false
}

const onClick = (e: MouseEvent) => {
  if (modo.value === 'oculto' || modo.value === 'texto' || reducido) return
  ondas.value = [...ondas.value, { id: ++ondaId, x: e.clientX, y: e.clientY }]
}

const quitarOnda = (id: number) => {
  ondas.value = ondas.value.filter((o) => o.id !== id)
}

const onSalir = () => {
  modo.value = 'oculto'
}

const actualizarMovimiento = () => {
  reducido = !!mqMovimiento?.matches
}

const activar = () => {
  habilitado.value = true
  document.documentElement.classList.add('cursor-pampa-on')
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener('pointerup', onUp, { passive: true })
  window.addEventListener('click', onClick, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  document.documentElement.addEventListener('mouseleave', onSalir)
}

const desactivar = () => {
  habilitado.value = false
  modo.value = 'oculto'
  document.documentElement.classList.remove('cursor-pampa-on')
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerdown', onDown)
  window.removeEventListener('pointerup', onUp)
  window.removeEventListener('click', onClick)
  window.removeEventListener('scroll', onScroll)
  document.documentElement.removeEventListener('mouseleave', onSalir)
  cancelAnimationFrame(raf)
  cancelAnimationFrame(rafScroll)
  raf = 0
  rafScroll = 0
}

const evaluar = () => {
  if (mqPuntero?.matches) {
    if (!habilitado.value) activar()
  } else if (habilitado.value) desactivar()
}

onMounted(() => {
  mqPuntero = window.matchMedia('(hover: hover) and (pointer: fine)')
  mqMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)')
  actualizarMovimiento()
  mqPuntero.addEventListener('change', evaluar)
  mqMovimiento.addEventListener('change', actualizarMovimiento)
  evaluar()
})

onBeforeUnmount(() => {
  desactivar()
  mqPuntero?.removeEventListener('change', evaluar)
  mqMovimiento?.removeEventListener('change', actualizarMovimiento)
})
</script>

<template>
  <div
    v-if="habilitado"
    class="cursor-pampa"
    :class="[`modo-${modo}`, { presionado, 'con-etiqueta': !!etiqueta }]"
    :style="vars"
    aria-hidden="true"
  >
    <div ref="seguidor" class="cursor-seguidor">
      <svg class="cursor-p" viewBox="-4 -4 48 48">
        <rect class="p-tallo" x="0" y="0" width="12" height="25" rx="3" />
        <rect class="p-pie" x="0" y="28" width="12" height="12" rx="3" />
        <path class="p-bowl" d="M18 0H27.5A12.5 12.5 0 0 1 27.5 25H18A3 3 0 0 1 15 22V3A3 3 0 0 1 18 0Z" />
      </svg>
    </div>
    <div ref="punto" class="cursor-punto">
      <span class="cursor-dot"></span>
      <Transition name="cursor-etiqueta">
        <span v-if="etiqueta" :key="etiqueta" class="cursor-etiqueta">{{ etiqueta }}</span>
      </Transition>
    </div>
    <span
      v-for="o in ondas"
      :key="o.id"
      class="cursor-onda"
      :style="{ left: `${o.x}px`, top: `${o.y}px` }"
      @animationend="quitarOnda(o.id)"
    ></span>
  </div>
</template>

<style scoped>
.cursor-pampa {
  position: fixed;
  inset: 0;
  z-index: 100;
  pointer-events: none;
  transition: opacity 0.25s ease;
}

.cursor-pampa.modo-oculto,
.cursor-pampa.modo-texto {
  opacity: 0;
}

.cursor-seguidor,
.cursor-punto {
  position: fixed;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  will-change: transform;
}

.cursor-p {
  --s: 0.55;
  --press: 1;
  position: absolute;
  width: 56px;
  height: 56px;
  overflow: visible;
  transform: translate(-50%, -50%) translate(-4.8px, 4.8px) scale(calc(var(--s) * var(--press)));
  transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.presionado .cursor-p {
  --press: 0.82;
}

.modo-activo .cursor-p {
  --s: 0.72;
  transform: translate(-50%, -50%) translate(26px, 28px) scale(calc(var(--s) * var(--press)));
}

.p-tallo,
.p-pie,
.p-bowl {
  transform-box: fill-box;
  transform-origin: center;
  transition:
    fill 0.3s ease,
    stroke 0.3s ease,
    stroke-width 0.3s ease,
    opacity 0.3s ease,
    transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.p-bowl {
  fill: transparent;
  stroke: var(--c-bowl);
  stroke-width: 3.2;
}

.p-tallo,
.p-pie {
  stroke: var(--c-borde);
  stroke-width: 2.4;
  paint-order: stroke;
}

.p-tallo {
  fill: var(--c-tallo);
  opacity: 0;
  transform: translateX(-10px) scaleY(0.4);
}

.p-pie {
  fill: var(--c-pie);
  opacity: 0;
  transform: translateY(10px) scale(0.4);
}

.modo-activo .p-bowl {
  fill: var(--c-bowl);
  stroke: var(--c-borde);
  stroke-width: 2.4;
  paint-order: stroke;
}

.modo-activo .p-tallo,
.modo-activo .p-pie {
  opacity: 1;
  transform: none;
}

.cursor-dot {
  position: absolute;
  left: -3px;
  top: -3px;
  width: 6px;
  height: 6px;
  border-radius: 2px;
  background: var(--c-bowl);
  transition: transform 0.25s ease, background-color 0.3s ease;
}

.modo-activo .cursor-dot {
  box-shadow: 0 0 0 1.5px var(--c-borde);
}

.cursor-etiqueta {
  position: absolute;
  left: 22px;
  top: 16px;
  white-space: nowrap;
  border-radius: 8px;
  padding: 5px 9px;
  background: var(--c-bowl);
  color: var(--c-texto);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  transition: background-color 0.3s ease, color 0.3s ease;
}

.modo-activo .cursor-etiqueta {
  left: 52px;
  top: 18px;
}

.cursor-etiqueta-enter-active,
.cursor-etiqueta-leave-active {
  transition: opacity 0.2s ease, transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.cursor-etiqueta-enter-from,
.cursor-etiqueta-leave-to {
  opacity: 0;
  transform: translate(-6px, -4px) scale(0.9);
}

.cursor-onda {
  position: fixed;
  width: 14px;
  height: 14px;
  margin: -7px 0 0 -7px;
  border-radius: 4px;
  border: 2px solid var(--c-bowl);
  animation: cursor-onda 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}

@keyframes cursor-onda {
  from {
    opacity: 0.9;
    transform: scale(0.6) rotate(0deg);
  }
  to {
    opacity: 0;
    transform: scale(4.2) rotate(45deg);
  }
}
</style>
