<script setup lang="ts">
import { computed, ref } from 'vue'
import { Calculator, Search, Minus, Plus, X, ShoppingBag, ShoppingCart, ScanBarcode, Receipt, LayoutGrid, Package, Wrench, Wallet } from 'lucide-vue-next'

interface Producto {
  code: string
  name: string
  price: number
  stock: number
  unit: 'L' | 'unid.'
  step: number
}

const productos: Producto[] = [
  { code: 'ACE-1040', name: 'Aceite 10W40 semisintético (granel)', price: 9800, stock: 186, unit: 'L', step: 0.5 },
  { code: 'ACE-5W30', name: 'Aceite 5W30 sintético (granel)', price: 14200, stock: 92, unit: 'L', step: 0.5 },
  { code: 'FIL-W712', name: 'Filtro de aceite W712/75', price: 14500, stock: 14, unit: 'unid.', step: 1 },
  { code: 'FIL-C2433', name: 'Filtro de aire C2433', price: 18900, stock: 6, unit: 'unid.', step: 1 },
  { code: 'SRV-CAMB', name: 'Mano de obra cambio de aceite', price: 25000, stock: 999, unit: 'unid.', step: 1 },
]

const busqueda = ref('')
const foco = ref(false)
const carrito = ref<{ p: Producto; qty: number }[]>([
  { p: productos[0]!, qty: 4.5 },
  { p: productos[2]!, qty: 1 },
])
const patente = ref('AE 482 KD')
const emitida = ref<string | null>(null)

const sugerencias = computed(() => {
  const q = busqueda.value.trim().toLowerCase()
  const libres = productos.filter((p) => !carrito.value.some((c) => c.p.code === p.code))
  return q ? libres.filter((p) => p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)) : libres
})

const total = computed(() => carrito.value.reduce((a, c) => a + Math.round(c.p.price * c.qty), 0))
const unidades = computed(() => carrito.value.reduce((a, c) => a + (c.p.unit === 'L' ? 1 : c.qty), 0))
const fmt = (n: number) => `$ ${n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const agregar = (p: Producto) => {
  carrito.value = [...carrito.value, { p, qty: p.unit === 'L' ? 4 : 1 }]
  busqueda.value = ''
  foco.value = false
  emitida.value = null
}
const cambiar = (i: number, dir: 1 | -1) => {
  const it = carrito.value[i]
  if (!it) return
  it.qty = Math.max(it.p.step, +(it.qty + dir * it.p.step).toFixed(1))
  emitida.value = null
}
const quitar = (i: number) => {
  carrito.value = carrito.value.filter((_, j) => j !== i)
  emitida.value = null
}
const cobrar = () => {
  if (!carrito.value.length) return
  emitida.value = `FC B 0003-${String(Math.floor(Math.random() * 90000) + 10000).padStart(8, '0')}`
}
const onEnter = () => {
  const p = sugerencias.value[0]
  if (p) agregar(p)
}

const atajos = [
  { k: 'F3', t: 'Producto' },
  { k: 'F5', t: 'Cliente' },
  { k: 'F8', t: 'Cobrar' },
  { k: 'F9', t: 'Cta. Cte.' },
]
const nav = [LayoutGrid, Calculator, Package, Wrench, Wallet]
</script>

<template>
  <div class="lubri flex bg-[#f9fafb] text-[#111827]">
    <aside class="hidden w-12 shrink-0 flex-col items-center gap-1.5 border-r border-gray-200 bg-white py-3 sm:flex" aria-hidden="true">
      <div class="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#1e3a5f]">
        <svg viewBox="0 0 64 64" class="h-6 w-6"><path d="M32 8C32 8 18 24 18 36c0 10.5 6.3 17 14 17s14-6.5 14-17C46 24 32 8 32 8Z" fill="#f59e0b" /></svg>
      </div>
      <span
        v-for="(I, i) in nav"
        :key="i"
        class="flex h-9 w-9 items-center justify-center rounded-lg"
        :class="i === 1 ? 'bg-[#f2f7ff] text-[#284c7c]' : 'text-gray-400'"
      ><component :is="I" :size="16" /></span>
    </aside>

    <div class="min-w-0 flex-1 p-3 sm:p-4">
      <div class="mb-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <div class="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e4effe] bg-[#f2f7ff] shadow-sm">
            <Calculator :size="17" class="text-[#284c7c]" :stroke-width="2.4" />
          </div>
          <div>
            <p class="text-base font-black leading-tight tracking-tight">Punto de Venta</p>
            <p class="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500"></span> Caja: Mostrador
            </p>
          </div>
        </div>
        <span class="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 shadow-sm shadow-emerald-100">Caja Abierta</span>
      </div>

      <div class="mb-3 hidden flex-wrap items-center gap-1 sm:flex">
        <span class="mr-0.5 text-[9px] font-bold uppercase tracking-widest text-gray-300">Atajos:</span>
        <span v-for="a in atajos" :key="a.k" class="flex items-center gap-1 rounded-lg border border-gray-100 bg-gray-50 px-1.5 py-0.5">
          <kbd class="rounded border border-gray-200 bg-white px-1 text-[9px] font-bold text-gray-500">{{ a.k }}</kbd>
          <span class="text-[9px] text-gray-400">{{ a.t }}</span>
        </span>
        <span class="flex items-center gap-1 rounded-lg border border-gray-100 bg-gray-50 px-1.5 py-0.5 text-[9px] text-gray-400"><ScanBarcode :size="10" /> Escanear</span>
      </div>

      <div class="grid gap-3 lg:grid-cols-[minmax(0,1fr)_176px]">
        <div class="flex min-w-0 flex-col gap-2.5">
          <div class="relative">
            <Search :size="16" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              v-model="busqueda"
              type="text"
              aria-label="Buscar producto por código o nombre"
              placeholder="Buscar producto por código o nombre..."
              class="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-9 pr-10 text-sm shadow-sm outline-none transition focus:border-[#507db9]"
              @focus="foco = true"
              @blur="foco = false"
              @keydown.enter.prevent="onEnter"
            />
            <kbd class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-gray-200 bg-gray-100 px-1.5 text-[9px] font-bold text-gray-400">F3</kbd>
            <ul v-if="foco && sugerencias.length" class="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
              <li v-for="p in sugerencias" :key="p.code">
                <button type="button" class="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-[#f2f7ff]" @mousedown.prevent="agregar(p)">
                  <span class="flex min-w-0 items-center gap-2">
                    <span class="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-400">{{ p.code }}</span>
                    <span class="truncate text-[13px] font-medium text-gray-800">{{ p.name }}</span>
                  </span>
                  <span class="shrink-0 text-[12px] font-bold text-emerald-600">{{ fmt(p.price) }}</span>
                </button>
              </li>
            </ul>
          </div>

          <div v-if="carrito.length" class="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div v-for="(c, i) in carrito" :key="c.p.code" class="px-3 py-2">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <span class="font-mono text-[10px] text-gray-400">{{ c.p.code }}</span>
                  <p class="text-[13px] font-medium leading-tight text-gray-900">{{ c.p.name }}</p>
                </div>
                <button type="button" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-red-500 hover:bg-red-50" aria-label="Quitar" @click="quitar(i)"><X :size="14" /></button>
              </div>
              <div class="mt-1 flex items-center gap-2">
                <div class="flex items-center">
                  <button type="button" class="flex h-7 w-7 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100" aria-label="Restar" @click="cambiar(i, -1)"><Minus :size="13" /></button>
                  <span class="w-11 text-center text-[13px] font-bold">{{ c.qty }}{{ c.p.unit === 'L' ? ' L' : '' }}</span>
                  <button type="button" class="flex h-7 w-7 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100" aria-label="Sumar" @click="cambiar(i, 1)"><Plus :size="13" /></button>
                </div>
                <span class="flex-1 truncate text-[11px] text-gray-400">× {{ fmt(c.p.price) }}{{ c.p.unit === 'L' ? ' por L' : '' }}</span>
                <span class="shrink-0 text-[13px] font-bold">{{ fmt(Math.round(c.p.price * c.qty)) }}</span>
              </div>
            </div>
          </div>
          <div v-else class="flex min-h-[150px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50/50 text-center">
            <ShoppingCart :size="40" class="text-gray-200" />
            <p class="mt-2 text-sm font-medium text-gray-400">Carrito vacío</p>
            <p class="text-xs text-gray-300">Buscá un producto para comenzar</p>
          </div>
        </div>

        <div class="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
          <label class="block">
            <span class="text-[12px] font-semibold text-gray-700">Vehículo</span>
            <span class="mt-1 flex overflow-hidden rounded-md border-2 border-gray-800 bg-white">
              <span class="flex w-5 items-center justify-center bg-[#003399] text-[7px] font-bold leading-none text-white">AR</span>
              <input v-model="patente" maxlength="9" class="w-full px-2 py-1 text-center font-mono text-sm font-bold tracking-widest outline-none" />
            </span>
            <span class="mt-1 block text-[10px] text-gray-400">Último service: 10.200 km · Filtro W712</span>
          </label>
          <div class="h-px bg-gray-200"></div>
          <div>
            <span class="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Total</span>
            <p class="whitespace-nowrap text-right text-xl font-bold text-emerald-600">{{ fmt(total) }}</p>
            <p class="mt-0.5 text-right text-[10px] text-gray-400">{{ carrito.length }} producto(s) · {{ unidades }} unidad(es)</p>
          </div>
          <button
            type="button"
            :disabled="!carrito.length"
            class="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#284c7c] text-white shadow-xl transition-transform hover:scale-[1.02] hover:bg-[#1e3a5f] disabled:opacity-50 disabled:hover:scale-100"
            @click="cobrar"
          >
            <ShoppingBag :size="18" />
            <span class="text-lg font-black">Cobrar</span>
            <kbd class="rounded border border-white/30 bg-white/15 px-1.5 text-[10px] font-bold">F8</kbd>
          </button>
          <div v-if="emitida" class="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-[11px] text-emerald-800" aria-live="polite">
            <p class="flex items-center gap-1.5 font-bold"><Receipt :size="13" /> {{ emitida }}</p>
            <p class="mt-0.5 text-emerald-700">CAE aprobado por ARCA · QR listo para imprimir</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lubri {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
</style>
