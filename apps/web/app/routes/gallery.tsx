import { useLocation } from 'react-router'
import GalleryPage from '../../src/pages/GalleryPage'
import { buildRouteMeta, buildBreadcrumbs, getLang } from '../seo'
import type { Route } from './+types/gallery'

const SEO = {
  es: {
    title: 'Galería de Surf en Nosara',
    description: 'Fotos y videos reales de clases de surf, surf trips y video análisis en Playa Guiones, Nosara, Costa Rica. Mirá la experiencia antes de reservar.',
  },
  en: {
    title: 'Surf Photos & Videos in Nosara',
    description: 'Real photos and videos from surf lessons, surf trips and video analysis at Playa Guiones, Nosara, Costa Rica. See the experience before you book.',
  },
}

export function meta({ location }: Route.MetaArgs) {
  const lang = getLang(location.pathname)
  const path = lang === 'es' ? '/galeria' : '/en/gallery'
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
  return { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' }
}

export default function Gallery() {
  const { pathname } = useLocation()
  return <GalleryPage lang={pathname.startsWith('/en') ? 'en' : 'es'} />
}
