import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

export const movimientoReducido = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useEnVista(clave: string, umbral = 0.25) {
  const el = useTemplateRef<HTMLElement | SVGElement>(clave)
  const visto = ref(false)
  let io: IntersectionObserver | null = null

  onMounted(() => {
    if (!('IntersectionObserver' in window) || !el.value) {
      visto.value = true
      return
    }
    io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          visto.value = true
          io?.disconnect()
        }
      },
      { threshold: umbral },
    )
    io.observe(el.value)
  })

  onBeforeUnmount(() => io?.disconnect())

  return { visto }
}

export function useProgresoScroll(clave: string, inicio = 0.85, fin = 0.35) {
  const el = useTemplateRef<HTMLElement>(clave)
  const progreso = ref(movimientoReducido() ? 1 : 0)
  let raf = 0

  const medir = () => {
    raf = 0
    const r = el.value?.getBoundingClientRect()
    if (!r) return
    const vh = window.innerHeight
    const desde = vh * inicio
    const hasta = vh * fin - r.height
    const p = (desde - r.top) / (desde - hasta)
    progreso.value = Math.max(0, Math.min(1, p))
  }

  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(medir)
  }

  onMounted(() => {
    if (movimientoReducido()) return
    medir()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    cancelAnimationFrame(raf)
  })

  return { progreso }
}
