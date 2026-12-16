import { useLocation } from 'react-router'
import BlogListPage from '../../src/pages/BlogListPage'
import { buildRouteMeta, buildBreadcrumbs, getLang } from '../seo'
import type { Route } from './+types/blog-list'

const SEO = {
  es: {
    title: 'Blog — Surf y Qué Hacer en Nosara, Costa Rica',
    description: 'Guía de Nosara: surf en Playa Guiones, qué hacer y actividades, mejores épocas para surfear, tips para principiantes y consejos de viaje a Costa Rica.',
  },
  en: {
    title: 'Blog — Surfing & Things to Do in Nosara, Costa Rica',
    description: 'Your Nosara guide: surfing at Playa Guiones, things to do and activities, best times to surf, beginner tips and Costa Rica travel advice.',
  },
}

export function meta({ location }: Route.MetaArgs) {
  const lang = getLang(location.pathname)
  const path = lang === 'es' ? '/blog' : '/en/blog'
  const seo = SEO[lang]
  return buildRouteMeta({
    title: seo.title,
    description: seo.description,
    lang,
    path,
    schemas: [buildBreadcrumbs(path, lang, 'Blog')],
  })
}

export function headers() {
  return { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' }
}

export default function BlogList() {
  const { pathname } = useLocation()
  return <BlogListPage lang={pathname.startsWith('/en') ? 'en' : 'es'} />
}
