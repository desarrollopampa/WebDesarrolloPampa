import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const raiz = resolve(import.meta.dirname, '..')
const ssr = resolve(raiz, 'dist-ssr')
const { render, datosEstructurados } = await import(pathToFileURL(resolve(ssr, 'entry-server.js')).href)

const archivo = resolve(raiz, 'dist/index.html')
const plantilla = readFileSync(archivo, 'utf8')
const marcaApp = '<div id="app"></div>'
if (!plantilla.includes(marcaApp) || !plantilla.includes('</head>')) throw new Error('Plantilla sin marcadores esperados')

const app = await render()
const jsonld = JSON.stringify(datosEstructurados).replace(/</g, '\\u003c')
const salida = plantilla
  .replace(marcaApp, `<div id="app">${app}</div>`)
  .replace('</head>', `  <script type="application/ld+json">${jsonld}</script>\n  </head>`)

writeFileSync(archivo, salida)
rmSync(ssr, { recursive: true, force: true })
console.log(`Prerender listo: ${(app.length / 1024).toFixed(1)} KB de HTML`)
