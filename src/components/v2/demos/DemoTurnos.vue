<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { CalendarDays, Clock, CloudSun, Sun, ChevronLeft, CheckCircle2, Timer } from 'lucide-vue-next'

const hoy = ref(new Date('2026-01-04T12:00:00'))
const dias = computed(() => Array.from({ length: 7 }, (_, i) => {
  const d = new Date(hoy.value)
  d.setDate(hoy.value.getDate() + i + 1)
  return {
    key: d.toISOString().slice(0, 10),
    corto: d.toLocaleDateString('es-AR', { weekday: 'short' }).replace('.', '').slice(0, 2),
    largo: d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }),
    num: d.getDate(),
    domingo: d.getDay() === 0,
  }
}))

const manana = ['09:00', '09:45', '10:30', '11:15']
const tarde = ['15:00', '15:45', '16:30', '17:15', '18:00', '18:45']
const cupo = (dia: number, h: number) => (dia * 7 + h * 3) % 5 === 0 ? 0 : ((dia + h) % 3) + 1

const precio = 24000
const sena = 8000
const fmt = (n: number) => `$ ${n.toLocaleString('es-AR')}`

const primerLibre = () => Math.max(0, dias.value.findIndex((d) => !d.domingo))
const diaSel = ref(primerLibre())
const horaSel = ref<string | null>(null)
const paso = ref<'dia' | 'resumen' | 'confirmado'>('dia')
const restante = ref(600)
let timer: number | undefined

const dia = computed(() => dias.value[diaSel.value]!)
const reloj = computed(() => `${String(Math.floor(restante.value / 60)).padStart(2, '0')}:${String(restante.value % 60).padStart(2, '0')}`)

const parar = () => window.clearInterval(timer)

const elegirDia = (i: number) => {
  if (dias.value[i]?.domingo) return
  diaSel.value = i
  horaSel.value = null
}

const elegirHora = (h: string) => {
  horaSel.value = h
  paso.value = 'resumen'
  restante.value = 600
  parar()
  timer = window.setInterval(() => {
    restante.value = Math.max(0, restante.value - 1)
    if (!restante.value) volver()
  }, 1000)
}

const volver = () => {
  parar()
  paso.value = 'dia'
  horaSel.value = null
}

const pagar = () => {
  parar()
  paso.value = 'confirmado'
}

onMounted(() => {
  hoy.value = new Date()
  diaSel.value = primerLibre()
})

onBeforeUnmount(parar)
</script>

<template>
  <div class="miagenda bg-[#f4f7fa] p-3 text-[#0f172a] sm:p-4">
    <div class="mb-3 flex items-center gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-3">
      <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#6366f1] text-sm font-bold text-white">KF</div>
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-semibold">Kinesiología Funcional</p>
        <p class="flex items-center gap-1 text-xs text-[#4b535e]"><Clock :size="12" /> 45 min · {{ fmt(precio) }}</p>
      </div>
      <span class="rounded-full bg-[#6366f1]/10 px-2.5 py-1 text-[11px] font-semibold text-[#4f46e5]">Paso {{ paso === 'dia' ? 1 : paso === 'resumen' ? 2 : 3 }} de 3</span>
    </div>

    <div v-if="paso === 'dia'" class="rounded-[22px] border border-[#e2e8f0] bg-white p-3 sm:p-4">
      <div class="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-[#6366f1]/[0.07] px-3 py-2 text-[12px] text-[#4b535e]">
        <span class="flex items-center gap-1.5"><CalendarDays :size="14" class="text-[#6366f1]" /> Elegí día y horario</span>
        <span class="rounded-full bg-[#4f46e5] px-3 py-0.5 text-[11px] font-bold text-white">{{ dias.filter((d) => !d.domingo).length }} días libres</span>
      </div>

      <div class="grid grid-cols-7 gap-1.5" role="group" aria-label="Día">
        <button
          v-for="(d, i) in dias"
          :key="d.key"
          type="button"
          :disabled="d.domingo"
          :aria-pressed="diaSel === i"
          class="relative flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-2xl border transition-all duration-150"
          :class="diaSel === i
            ? 'border-[#4f46e5] bg-[#4f46e5] text-white shadow-[0_16px_30px_-18px_rgba(79,70,229,0.75)]'
            : d.domingo
              ? 'cursor-not-allowed border-[#e2e8f0]/70 bg-[#f8fafc]/60 text-[#4b535e]/50'
              : 'border-[#e2e8f0] bg-[#f8fafc] hover:-translate-y-0.5 hover:border-[#6366f1]/50'"
          @click="elegirDia(i)"
        >
          <span class="text-[10px] font-extrabold uppercase opacity-70">{{ d.corto }}</span>
          <span class="text-[15px] font-bold leading-none">{{ d.num }}</span>
          <span v-if="!d.domingo" class="h-1 w-1 rounded-full" :class="diaSel === i ? 'bg-white' : 'bg-[#6366f1]'"></span>
        </button>
      </div>

      <div class="mt-3 rounded-2xl bg-[#6366f1]/[0.12] px-3 py-2.5 text-[13px] font-bold text-[#4f46e5] first-letter:uppercase">{{ dia.largo }}</div>

      <div v-for="g in [{ t: 'Mañana', icon: Sun, hs: manana, o: 0 }, { t: 'Tarde', icon: CloudSun, hs: tarde, o: 4 }]" :key="g.t" class="mt-3">
        <p class="mb-1.5 flex items-center gap-1.5 text-[12px] font-extrabold text-[#6366f1]">
          <component :is="g.icon" :size="14" /> {{ g.t }}
        </p>
        <div class="grid grid-cols-3 gap-1.5">
          <button
            v-for="(h, j) in g.hs"
            :key="h"
            type="button"
            :disabled="!cupo(diaSel, j + g.o)"
            class="flex h-14 flex-col items-center justify-center gap-1 rounded-[14px] border transition-all"
            :class="cupo(diaSel, j + g.o)
              ? 'border-[#e2e8f0] bg-[#f8fafc] hover:-translate-y-0.5 hover:border-[#6366f1] hover:bg-[#6366f1]/10'
              : 'cursor-not-allowed border-transparent bg-[#ef4444]/[0.07] text-[#4b535e]/60'"
            @click="elegirHora(h)"
          >
            <span class="text-[15px] font-semibold leading-none">{{ h }}</span>
            <span class="text-[10px] leading-none" :class="cupo(diaSel, j + g.o) ? 'text-[#4b535e]' : 'text-[#ef4444]'">{{ cupo(diaSel, j + g.o) ? `${cupo(diaSel, j + g.o)} ${cupo(diaSel, j + g.o) === 1 ? 'cupo' : 'cupos'}` : 'Ocupado' }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-else-if="paso === 'resumen'" class="rounded-[22px] border border-[#e2e8f0] bg-white p-4" aria-live="polite">
      <div class="mb-3 flex items-center justify-between">
        <button type="button" class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8fafc] ring-1 ring-[#e2e8f0]" aria-label="Volver" @click="volver"><ChevronLeft :size="18" /></button>
        <span class="flex items-center gap-1.5 rounded-full bg-[#f59e0b]/15 px-3 py-1 text-[12px] font-semibold text-[#b45309]"><Timer :size="13" /> Reservado {{ reloj }}</span>
      </div>
      <p class="text-lg font-semibold">Resumen de tu turno</p>
      <div class="mt-3 space-y-1.5">
        <div class="flex justify-between rounded-xl bg-[#f8fafc] px-3 py-2.5 text-sm"><span class="text-[#4b535e]">Fecha</span><span class="font-semibold first-letter:uppercase">{{ dia.largo }}</span></div>
        <div class="flex justify-between rounded-xl bg-[#f8fafc] px-3 py-2.5 text-sm"><span class="text-[#4b535e]">Horario</span><span class="font-semibold">{{ horaSel }} h</span></div>
        <div class="flex justify-between rounded-xl bg-[#6366f1]/10 px-3 py-2.5 text-sm"><span class="text-[#4f46e5]">Seña ahora</span><span class="font-bold text-[#4f46e5]">{{ fmt(sena) }}</span></div>
      </div>
      <p class="mt-2 text-xs text-[#4b535e]">Nadie más puede tomar este horario mientras completás el pago.</p>
      <button type="button" class="mt-3 min-h-12 w-full rounded-xl bg-[#009EE3] text-sm font-semibold text-white transition hover:brightness-110" @click="pagar">Pagar seña con Mercado Pago</button>
    </div>

    <div v-else class="rounded-[22px] border border-[#e2e8f0] bg-white p-5 text-center" aria-live="polite">
      <CheckCircle2 :size="40" class="mx-auto text-[#22c55e]" />
      <p class="mt-2 text-lg font-semibold">¡Turno confirmado!</p>
      <p class="text-sm text-[#4b535e] first-letter:uppercase">{{ dia.largo }} · {{ horaSel }} h</p>
      <ul class="mx-auto mt-3 max-w-[300px] space-y-1 text-left text-[13px] text-[#4b535e]">
        <li>· Seña de {{ fmt(sena) }} acreditada al profesional</li>
        <li>· Recordatorio por WhatsApp 24 h y 2 h antes</li>
        <li>· Agregado a Google Calendar</li>
      </ul>
      <button type="button" class="mt-4 min-h-11 rounded-xl px-4 text-sm font-semibold text-[#4f46e5] ring-1 ring-[#6366f1]/30 hover:bg-[#6366f1]/5" @click="volver">Reservar otro turno</button>
    </div>
  </div>
</template>

<style scoped>
.miagenda {
  font-family: 'Poppins', ui-sans-serif, system-ui, sans-serif;
}
</style>
