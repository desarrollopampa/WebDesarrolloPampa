import { createApp, createSSRApp } from 'vue'
import App from './App.vue'
import './style.css'

const el = document.getElementById('app')!
const app = el.firstElementChild ? createSSRApp(App) : createApp(App)
app.mount(el)
