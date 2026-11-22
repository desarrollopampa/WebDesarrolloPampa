import { ref } from 'vue'
import type { LoteId } from '@/data/lotes'

export type Modalidad = 'cero' | 'reemplazo' | 'integrar'

const partes = ref<LoteId[]>([])
const modalidad = ref<Modalidad | null>(null)

export function useSeleccion() {
  const pedirLote = (id: LoteId) => {
    if (!partes.value.includes(id)) partes.value = [...partes.value, id]
    document.getElementById('presupuesto')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return { partes, modalidad, pedirLote }
}
