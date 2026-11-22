<script setup lang="ts">
import { computed, ref } from 'vue'
import { ShoppingBag, X } from 'lucide-vue-next'

const colores = [
  { id: 'solar', label: 'Solar Blue', hex: '#2F4E8C', img: '/proyectos/rive-0.webp' },
  { id: 'white', label: 'White', hex: '#F2F2F2', img: '/proyectos/rive-1.webp' },
  { id: 'cement', label: 'Cement Grey', hex: '#A7A9AC', img: '/proyectos/rive-3.webp' },
]
const talles = [
  { t: 'S', stock: 3 },
  { t: 'M', stock: 6 },
  { t: 'L', stock: 2 },
  { t: 'XL', stock: 0 },
]
const precio = 38500

const color = ref('solar')
const talle = ref<string | null>(null)
const carrito = ref<{ color: string; talle: string }[]>([])
const abierto = ref(false)

const actual = computed(() => colores.find((c) => c.id === color.value)!)
const total = computed(() => carrito.value.length * precio)
const fmt = (n: number) => `$${n.toLocaleString('es-AR')}`

const agregar = () => {
  if (!talle.value) return
  carrito.value = [...carrito.value, { color: actual.value.label, talle: talle.value }]
  abierto.value = true
}
const quitar = (i: number) => {
  carrito.value = carrito.value.filter((_, j) => j !== i)
  if (!carrito.value.length) abierto.value = false
}
</script>

<template>
  <div class="rive relative overflow-hidden bg-[#F9F9F9] text-black">
    <div class="flex items-center justify-between border-b border-black/5 px-4 py-3">
      <span class="font-display text-base font-bold tracking-[0.3em]">RIVE</span>
      <div class="hidden gap-5 text-[9px] uppercase tracking-widest text-[#8E9299] sm:flex">
        <span class="text-black">Remeras</span><span>Abrigos</span><span>Pantalones</span>
      </div>
      <button type="button" class="relative flex h-9 w-9 items-center justify-center" aria-label="Abrir carrito" @click="abierto = !abierto">
        <ShoppingBag :size="17" :stroke-width="1.6" />
        <span v-if="carrito.length" class="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[9px] font-bold text-white">{{ carrito.length }}</span>
      </button>
    </div>

    <div class="grid gap-5 p-4 sm:grid-cols-[0.9fr_1fr]">
      <div class="flex gap-2">
        <div class="flex flex-col gap-2">
          <button
            v-for="c in colores"
            :key="c.id"
            type="button"
            class="aspect-[4/5] w-11 overflow-hidden border bg-[#8E9299]/10 transition"
            :class="color === c.id ? 'border-black' : 'border-transparent opacity-60 hover:opacity-100'"
            :aria-label="`Ver ${c.label}`"
            @click="color = c.id"
          ><img :src="c.img" alt="" class="h-full w-full object-cover" loading="lazy" /></button>
        </div>
        <div class="relative aspect-[4/5] flex-1 overflow-hidden rounded-[4px] bg-[#8E9299]/10">
          <Transition name="rive-foto">
            <img :key="actual.img" :src="actual.img" :alt="`Remera RIVE color ${actual.label}`" class="absolute inset-0 h-full w-full object-cover" />
          </Transition>
        </div>
      </div>

      <div class="flex flex-col gap-4">
        <div>
          <p class="text-[9px] uppercase tracking-widest text-[#8E9299]">Remeras</p>
          <p class="mt-1 font-display text-xl font-bold uppercase leading-tight tracking-widest">Heavy Tee</p>
          <p class="mt-1 text-lg font-black">{{ fmt(precio) }}</p>
        </div>

        <div class="grid grid-cols-2 gap-3 border-y border-black/5 py-3">
          <div class="flex flex-col gap-0.5">
            <span class="text-[9px] uppercase tracking-widest text-[#8E9299]">Color</span>
            <span class="text-[11px] font-bold uppercase">{{ actual.label }}</span>
          </div>
          <div class="flex flex-col gap-0.5">
            <span class="text-[9px] uppercase tracking-widest text-[#8E9299]">Corte</span>
            <span class="text-[11px] font-bold uppercase">Oversize</span>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <span class="text-[10px] font-bold uppercase tracking-widest">Seleccionar talla</span>
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="x in talles"
              :key="x.t"
              type="button"
              :disabled="!x.stock"
              :aria-pressed="talle === x.t"
              class="min-h-11 border text-xs font-bold uppercase tracking-widest transition-all"
              :class="talle === x.t ? 'scale-95 border-black bg-black text-white' : !x.stock ? 'cursor-not-allowed border-black/5 bg-gray-50 text-[#8E9299] line-through opacity-50' : 'border-black/20 hover:border-black'"
              @click="talle = x.t"
            >{{ x.t }}</button>
          </div>
          <p class="text-[9px] uppercase tracking-widest text-[#8E9299]">
            {{ talle ? `${talles.find((x) => x.t === talle)?.stock} en stock` : 'Stock propio por talle' }}
          </p>
        </div>

        <button
          type="button"
          class="min-h-12 w-full text-[11px] font-bold uppercase tracking-[0.2em] transition-colors"
          :class="talle ? 'bg-black text-white hover:bg-[#8E9299]' : 'cursor-not-allowed bg-black/5 text-black/40'"
          @click="agregar"
        >{{ talle ? 'Agregar al carrito' : 'Seleccionar una talla' }}</button>
      </div>
    </div>

    <Transition name="rive-panel">
      <aside v-if="abierto" class="absolute inset-y-0 right-0 flex w-[78%] max-w-[300px] flex-col border-l border-black/10 bg-white shadow-2xl" aria-label="Carrito">
        <div class="flex items-center justify-between border-b border-black/5 px-4 py-3">
          <span class="text-[10px] font-bold uppercase tracking-widest">Carrito ({{ carrito.length }})</span>
          <button type="button" class="flex h-9 w-9 items-center justify-center" aria-label="Cerrar carrito" @click="abierto = false"><X :size="16" /></button>
        </div>
        <ul class="flex-1 divide-y divide-black/5 overflow-y-auto px-4">
          <li v-for="(it, i) in carrito" :key="i" class="flex items-center justify-between gap-2 py-3">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-wider">Heavy Tee</p>
              <p class="text-[9px] uppercase tracking-widest text-[#8E9299]">{{ it.color }} · {{ it.talle }}</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-black">{{ fmt(precio) }}</span>
              <button type="button" class="flex h-8 w-8 items-center justify-center text-[#8E9299] hover:text-black" aria-label="Quitar" @click="quitar(i)"><X :size="13" /></button>
            </div>
          </li>
          <li v-if="!carrito.length" class="py-6 text-center text-[10px] uppercase tracking-widest text-[#8E9299]">Carrito vacío</li>
        </ul>
        <div class="border-t border-black/5 p-4">
          <div class="mb-3 flex justify-between text-[10px] font-bold uppercase tracking-widest">
            <span>Total</span><span>{{ fmt(total) }}</span>
          </div>
          <div v-if="carrito.length" class="mb-3 rounded-lg rounded-tr-sm bg-[#DCF8C6] p-2.5 text-[11px] leading-snug text-black/80" aria-live="polite">
            Hola RIVE! Quiero hacer este pedido:<br />
            <span v-for="(it, i) in carrito" :key="i">· Heavy Tee {{ it.color }} T.{{ it.talle }}<br /></span>
            Total: {{ fmt(total) }}
          </div>
          <button type="button" :disabled="!carrito.length" class="min-h-12 w-full bg-[#25D366] text-[11px] font-bold uppercase tracking-[0.2em] text-black disabled:opacity-40">Finalizar por WhatsApp</button>
        </div>
      </aside>
    </Transition>
  </div>
</template>

<style scoped>
.rive {
  font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
}
.rive-foto-enter-active,
.rive-foto-leave-active {
  transition: opacity 0.54s cubic-bezier(0.22, 1, 0.36, 1), transform 0.54s cubic-bezier(0.22, 1, 0.36, 1);
}
.rive-foto-enter-from {
  opacity: 0;
  transform: scale(1.05);
}
.rive-foto-leave-to {
  opacity: 0;
}
.rive-panel-enter-active,
.rive-panel-leave-active {
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
.rive-panel-enter-from,
.rive-panel-leave-to {
  transform: translateX(100%);
}
@media (prefers-reduced-motion: reduce) {
  .rive-foto-enter-active,
  .rive-foto-leave-active,
  .rive-panel-enter-active,
  .rive-panel-leave-active {
    transition: none;
  }
}
</style>
