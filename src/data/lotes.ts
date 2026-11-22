import { PROJECTS } from './projects'
import type { Project } from '@/types/project'

export type LoteId = 'tienda' | 'turnos' | 'taller' | 'medida'

export interface Lote {
  id: LoteId
  numero: string
  nombre: string
  titulo: string
  producto: string
  rubro: string
  promesa: string
  color: string
  colorTexto: string
  angulo: number
  resuelve: string[]
  marca: string
  project: Project
}

const byId = (id: string): Project => {
  const p = PROJECTS.find((x) => x.id === id)
  if (!p) throw new Error(`Proyecto ${id} no encontrado`)
  return p
}

export const LOTES: Lote[] = [
  {
    id: 'tienda',
    numero: '01',
    nombre: 'Ventas',
    titulo: 'Tienda online con pedidos por WhatsApp',
    producto: 'Catálogo, pedidos y cobros',
    rubro: 'Comercios, marcas, distribuidoras',
    promesa: 'Catálogo online con variantes, stock y precios administrados desde un solo lugar. El pedido llega completo por WhatsApp o se cobra en línea.',
    color: '#D6F46A',
    colorTexto: '#5E7A12',
    angulo: -38,
    resuelve: ['Variantes con stock propio por talle, color o medida', 'Precios calculados por costo y margen', 'Imágenes optimizadas para conexiones lentas'],
    marca: 'RIVE',
    project: byId('rive-store'),
  },
  {
    id: 'turnos',
    numero: '02',
    nombre: 'Agenda',
    titulo: 'Turnos online con seña por MercadoPago',
    producto: 'Turnos, reservas y señas',
    rubro: 'Consultorios, estudios, complejos deportivos',
    promesa: 'Reservas online las 24 horas, con seña por MercadoPago y recordatorios automáticos para reducir ausencias.',
    color: '#A9C8F5',
    colorTexto: '#2F5FA8',
    angulo: 0,
    resuelve: ['Horarios bloqueados mientras se procesa el pago', 'Recordatorios por WhatsApp, SMS y correo', 'Sincronización con Google Calendar'],
    marca: 'MiAgenda',
    project: byId('miagenda-booking'),
  },
  {
    id: 'taller',
    numero: '03',
    nombre: 'Gestión',
    titulo: 'Punto de venta y facturación electrónica ARCA',
    producto: 'Caja, stock y facturación',
    rubro: 'Talleres, comercios, servicios técnicos',
    promesa: 'Punto de venta, control de stock y facturación electrónica en un mismo sistema. Sigue operando sin conexión a internet.',
    color: '#F4A27C',
    colorTexto: '#9A4520',
    angulo: 52,
    resuelve: ['Caja con atajos de teclado y lector de código', 'Facturas A, B y C integradas con ARCA', 'Historial por cliente, equipo o vehículo'],
    marca: 'Lubricentro POS',
    project: byId('pos-lubricentro'),
  },
  {
    id: 'medida',
    numero: '04',
    nombre: 'Procesos propios',
    titulo: 'Sitio y panel de salidas para agencia de viajes',
    producto: 'Reglas propias del negocio',
    rubro: 'Agencias, servicios, operaciones con lógica propia',
    promesa: 'La lógica que hace único a tu negocio, modelada en software. En la agencia de viajes, cada salida calcula sola su estado según cupo, vendidos y mínimo, y el precio publicado tiene que cuadrar con su desglose.',
    color: '#F4F6F0',
    colorTexto: '#103B3F',
    angulo: 90,
    resuelve: ['Estado de cada salida calculado por cupo y mínimo', 'Precio desglosado que se valida contra la tarifa', 'Sitio en español, inglés y portugués'],
    marca: 'Agencia de viajes',
    project: byId('travel-agency'),
  },
]
