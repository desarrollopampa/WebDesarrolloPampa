import type { Directive } from 'vue'

const limpiezas = new WeakMap<HTMLElement, () => void>()

export const vInclinar: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    if (typeof window === 'undefined') return
    const puntero = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!puntero || reducido) return

    const max = binding.value ?? 6
    el.classList.add('inclina')

    const mover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      el.style.transitionDelay = '0ms'
      el.style.setProperty('--mx', `${px * 100}%`)
      el.style.setProperty('--my', `${py * 100}%`)
      el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg)`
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
