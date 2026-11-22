<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { movimientoReducido } from '@/composables/useEnVista'

const props = defineProps<{ texto: string }>()

const GLIFOS = '01<>/[]{}#=+*·_ABCDEFGHJKLMNPRSTUVXYZ'
const visible = ref(props.texto)
let raf = 0

const animar = (destino: string) => {
  cancelAnimationFrame(raf)
  if (movimientoReducido()) {
    visible.value = destino
    return
  }
  const inicio = performance.now()
  const duracion = Math.min(700, 220 + destino.length * 22)
  const cuadro = (ahora: number) => {
    const t = Math.min(1, (ahora - inicio) / duracion)
    const fijas = Math.floor(destino.length * t)
    let salida = destino.slice(0, fijas)
    for (let i = fijas; i < destino.length; i++) {
      const c = destino[i]
      salida += c === ' ' ? ' ' : GLIFOS[Math.floor(Math.random() * GLIFOS.length)]
    }
    visible.value = salida
    if (t < 1) raf = requestAnimationFrame(cuadro)
  }
  raf = requestAnimationFrame(cuadro)
}

watch(() => props.texto, animar)

onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <span class="sr-only">{{ texto }}</span>
  <span aria-hidden="true">{{ visible }}</span>
</template>
