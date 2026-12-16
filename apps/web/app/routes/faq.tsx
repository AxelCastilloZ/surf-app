import { useLocation } from 'react-router'
import FaqPage from '../../src/pages/FaqPage'
import { buildRouteMeta, buildBreadcrumbs, getLang } from '../seo'
import type { Route } from './+types/faq'

const SEO = {
  es: {
    title: 'Preguntas Frecuentes — Surf en Nosara',
    description: '¿Necesito experiencia? ¿Qué llevo? ¿Cómo reservo? Resolvemos las dudas más comunes sobre clases de surf en Playa Guiones, Nosara, Costa Rica.',
  },
  en: {
    title: 'Surf Lesson FAQ — Nosara, Costa Rica',
    description: 'Do I need experience? What should I bring? How do I book? Answers to the most common questions about surf lessons at Playa Guiones, Nosara, Costa Rica.',
  },
}

export function meta({ location }: Route.MetaArgs) {
  const lang = getLang(location.pathname)
  const path = lang === 'es' ? '/preguntas-frecuentes' : '/en/faq'
  const seo = SEO[lang]
  return buildRouteMeta({
    title: seo.title,
    description: seo.description,
    lang,
    path,
    schemas: [buildBreadcrumbs(path, lang, seo.title)],
  })
}

export function headers() {
  return { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' }
}

export default function Faq() {
  const { pathname } = useLocation()
  return <FaqPage lang={pathname.startsWith('/en') ? 'en' : 'es'} />
}
