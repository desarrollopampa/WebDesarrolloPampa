<script setup lang="ts">
import { computed, ref } from 'vue'
import { Plane, ChevronDown, UserPlus, RotateCcw } from 'lucide-vue-next'

type Estado = 'abierta' | 'confirmada' | 'ultimos' | 'agotada'

interface Salida {
  id: string
  salida: string
  regreso: string
  cupo: number
  vendidos: number
  minimo: number
}

const UMBRAL_ULTIMOS = 4
const etiqueta: Record<Estado, string> = {
  abierta: 'Abierta',
  confirmada: 'Salida confirmada',
  ultimos: 'Últimos lugares',
  agotada: 'Agotada',
}

const inicial = (): Salida[] => [
  { id: 'ri-0420', salida: '2027-04-20', regreso: '2027-04-25', cupo: 30, vendidos: 18, minimo: 15 },
  { id: 'ri-0824', salida: '2027-08-24', regreso: '2027-08-29', cupo: 30, vendidos: 7, minimo: 15 },
]
const salidas = ref<Salida[]>(inicial())
const sel = ref('ri-0824')
const verDesglose = ref(false)

const desglose = [
  { concepto: 'Vuelos ida y vuelta desde Buenos Aires', monto: 430 },
  { concepto: 'Hotel con desayuno · 5 noches', monto: 560 },
  { concepto: 'Excursiones del itinerario', monto: 180 },
  { concepto: 'Traslados aeropuerto y hotel', monto: 40 },
  { concepto: 'Asistencia al viajero', monto: 30 },
  { concepto: 'Impuestos y tasas aéreas', monto: 50 },
]
const precio = desglose.reduce((a, d) => a + d.monto, 0)
const cuotas = 6

const libres = (s: Salida) => Math.max(0, s.cupo - s.vendidos)
const estado = (s: Salida): Estado => {
  const q = libres(s)
  if (q === 0) return 'agotada'
  if (q <= UMBRAL_ULTIMOS) return 'ultimos'
  if (s.vendidos >= s.minimo) return 'confirmada'
  return 'abierta'
}

const actual = computed(() => salidas.value.find((s) => s.id === sel.value)!)
const fecha = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }).replace('.', '')
const usd = (n: number) => `US$ ${n.toLocaleString('es-AR')}`

const vender = () => {
  const s = actual.value
  if (libres(s) > 0) s.vendidos = Math.min(s.cupo, s.vendidos + 3)
}
const reiniciar = () => {
  salidas.value = inicial()
}
</script>

<template>
  <div class="turismo bg-[#f4f7f8] p-3 text-[#17262d] sm:p-4">
    <div class="grid gap-3 sm:grid-cols-[1fr_1.05fr]">
      <article class="flex flex-col overflow-hidden rounded-[14px] border border-[#dfe6e9] bg-white transition-shadow hover:border-[#c3ced3] hover:shadow-[0_10px_30px_-14px_rgb(23_38_45/0.28)]">
        <div class="relative aspect-[3/2] bg-[#eef3f5]">
          <img src="/proyectos/turismo-copacabana.webp" alt="Playa de Copacabana, Río de Janeiro" class="h-full w-full object-cover" loading="lazy" />
        </div>
        <div class="flex flex-1 flex-col gap-1.5 p-3.5">
          <div class="flex min-h-[26px] items-center justify-between gap-2 text-[13px] text-[#55676f]">
            <span>Brasil</span>
            <span v-if="estado(actual) !== 'abierta'" class="badge" :class="estado(actual)">{{ etiqueta[estado(actual)] }}</span>
          </div>
          <h3 class="text-[1.2rem] font-[650] leading-tight tracking-[-0.018em]">Río de Janeiro</h3>
          <p class="text-[13px] text-[#55676f]">6 días · vuelo, hotel y excursiones</p>
          <p class="text-[13px] text-[#55676f]">Salida: {{ fecha(actual.salida) }} – {{ fecha(actual.regreso) }}</p>
          <div class="mt-auto flex items-end justify-between gap-2 border-t border-[#dfe6e9] pt-2.5">
            <strong class="text-[1.3rem] tracking-[-0.01em]">{{ usd(precio) }}</strong>
            <span class="text-right text-[11px] text-[#55676f]">por persona · {{ cuotas }} cuotas</span>
          </div>
        </div>
      </article>

      <div class="flex flex-col gap-2.5">
        <div class="rounded-[14px] border border-[#dfe6e9] bg-white p-3">
          <p class="mb-2 flex items-center gap-1.5 text-[13px] font-semibold"><Plane :size="14" class="text-[#0b6a7a]" /> Salidas</p>
          <div class="flex flex-col gap-1.5" role="radiogroup" aria-label="Salida">
            <button
              v-for="s in salidas"
              :key="s.id"
              type="button"
              role="radio"
              :aria-checked="sel === s.id"
              class="rounded-[10px] border px-3 py-2 text-left transition-colors"
              :class="sel === s.id ? 'border-[#0b6a7a] bg-[#0b6a7a]/[0.06]' : 'border-[#dfe6e9] hover:border-[#c3ced3]'"
              @click="sel = s.id"
            >
              <span class="flex items-center justify-between gap-2">
                <span class="text-[13px] font-semibold">{{ fecha(s.salida) }} – {{ fecha(s.regreso) }}</span>
                <span class="badge" :class="estado(s)">{{ etiqueta[estado(s)] }}</span>
              </span>
              <span class="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[#eef3f5]">
                <span class="block h-full rounded-full transition-[width] duration-500" :class="estado(s) === 'ultimos' ? 'bg-[#b4531a]' : estado(s) === 'agotada' ? 'bg-[#c3ced3]' : 'bg-[#0b6a7a]'" :style="{ width: `${(s.vendidos / s.cupo) * 100}%` }"></span>
              </span>
              <span class="mt-1 flex justify-between text-[11px] text-[#55676f]">
                <span>{{ s.vendidos }} de {{ s.cupo }} vendidos · mínimo {{ s.minimo }}</span>
                <span>{{ libres(s) }} libres</span>
              </span>
            </button>
          </div>
          <div class="mt-2.5 flex gap-1.5">
            <button
              type="button"
              :disabled="!libres(actual)"
              class="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#0b6a7a] px-3 text-[13px] font-semibold text-white transition-colors hover:bg-[#095865] disabled:opacity-40"
              @click="vender"
            ><UserPlus :size="15" /> Vender 3 lugares</button>
            <button type="button" class="flex min-h-11 w-11 items-center justify-center rounded-[10px] border border-[#c3ced3] text-[#55676f] hover:bg-[#eef3f5]" aria-label="Reiniciar cupos" @click="reiniciar"><RotateCcw :size="15" /></button>
          </div>
        </div>

        <div class="rounded-[14px] border border-[#dfe6e9] bg-white">
          <button type="button" class="flex min-h-11 w-full items-center justify-between px-3 text-[13px] font-semibold" :aria-expanded="verDesglose" @click="verDesglose = !verDesglose">
            Qué incluye el precio
            <ChevronDown :size="16" class="transition-transform" :class="{ 'rotate-180': verDesglose }" />
          </button>
          <div v-if="verDesglose" class="border-t border-[#dfe6e9] px-3 py-2">
            <div v-for="d in desglose" :key="d.concepto" class="flex justify-between gap-2 py-0.5 text-[12px]">
              <span class="text-[#55676f]">{{ d.concepto }}</span><span class="font-semibold">{{ usd(d.monto) }}</span>
            </div>
            <div class="mt-1 flex justify-between border-t border-dashed border-[#c3ced3] pt-1 text-[12px] font-bold">
              <span>Total</span><span class="text-[#1c7a4a]">{{ usd(precio) }} ✓</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.turismo {
  font-family: 'Archivo', system-ui, -apple-system, 'Segoe UI', sans-serif;
}
.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 1px 8px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
  border: 1px solid #c3ced3;
  border-radius: 999px;
  white-space: nowrap;
}
.badge.abierta {
  color: #55676f;
  border-color: #dfe6e9;
}
.badge.confirmada {
  color: #1c7a4a;
  border-color: color-mix(in srgb, #1c7a4a 40%, transparent);
}
.badge.confirmada::before {
  content: '\2713';
}
.badge.ultimos {
  background: #b4531a;
  border-color: #b4531a;
  color: #fff;
}
.badge.agotada {
  color: #55676f;
  border-color: #dfe6e9;
  text-decoration: line-through;
}
</style>
