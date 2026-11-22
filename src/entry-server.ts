import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'
import { LOTES } from './data/lotes'
import { AGENCY_CONFIG } from './config/agency'

export const render = () => renderToString(createSSRApp(App))

const url = `${AGENCY_CONFIG.siteUrl}/`
const org = `${url}#organizacion`

export const datosEstructurados = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfessionalService',
      '@id': org,
      name: AGENCY_CONFIG.name,
      url,
      logo: `${url}logo.png`,
      image: `${url}og.png`,
      description:
        'Estudio de desarrollo de software a medida en Córdoba, Argentina: tiendas online, sistemas de turnos, punto de venta con facturación electrónica ARCA y procesos a medida.',
      email: AGENCY_CONFIG.email,
      telephone: `+${AGENCY_CONFIG.whatsappNumber}`,
      address: { '@type': 'PostalAddress', addressRegion: 'Córdoba', addressCountry: 'AR' },
      areaServed: { '@type': 'Country', name: 'Argentina' },
      knowsAbout: [
        'Desarrollo de software a medida',
        'Facturación electrónica ARCA',
        'Sistemas de punto de venta',
        'Sistemas de turnos online',
        'Tiendas online',
        'Integración con MercadoPago',
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Servicios de desarrollo de software',
        itemListElement: LOTES.map((l) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: l.titulo, description: l.promesa, provider: { '@id': org } },
        })),
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${url}#sitio`,
      url,
      name: AGENCY_CONFIG.name,
      inLanguage: 'es-AR',
      publisher: { '@id': org },
    },
    {
      '@type': 'ItemList',
      name: 'Proyectos de Desarrollo Pampa',
      itemListElement: LOTES.map((l, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'CreativeWork',
          name: `${l.marca}: ${l.titulo}`,
          description: l.project.shortDescription,
          ...(l.project.liveUrl ? { url: l.project.liveUrl } : {}),
          creator: { '@id': org },
        },
      })),
    },
  ],
}
