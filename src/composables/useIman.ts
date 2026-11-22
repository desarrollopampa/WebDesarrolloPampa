import type { Directive } from 'vue'

const limpiezas = new WeakMap<HTMLElement, () => void>()

export const vIman: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    if (typeof window === 'undefined') return
    const puntero = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!puntero || reducido) return

    const fuerza = binding.value ?? 0.3
    el.classList.add('iman')

    const mover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      el.style.transform = `translate(${dx * fuerza}px, ${dy * fuerza}px)`
    }
    const soltar = () => {
      el.style.transform = ''
    }

    el.addEventListener('pointermove', mover)
    el.addEventListener('pointerleave', soltar)
    limpiezas.set(el, () => {
      el.removeEventListener('pointermove', mover)
      el.removeEventListener('pointerleave', soltar)
    })
  },
  unmounted(el) {
    limpiezas.get(el)?.()
    limpiezas.delete(el)
  },
}
