import { useLocation } from 'react-router'
import BookingFormPage from '../../src/pages/BookingFormPage'
import { buildRouteMeta, buildBreadcrumbs, getLang } from '../seo'
import type { Route } from './+types/booking'

const SEO = {
  es: {
    title: 'Reserva tu Clase de Surf en Nosara',
    description: 'Reserva online tu clase de surf en Playa Guiones, Nosara. Instructores certificados ISA, grupos pequeños y todos los niveles. Confirma tu lección en minutos.',
  },
  en: {
    title: 'Book a Surf Lesson in Nosara',
    description: 'Book your surf lesson at Playa Guiones, Nosara online. ISA-certified instructors, small groups, all levels. Reserve your spot in just a few minutes.',
  },
}

export function meta({ location }: Route.MetaArgs) {
  const lang = getLang(location.pathname)
  const path = lang === 'es' ? '/reservar' : '/en/book'
  const seo = SEO[lang]
  return buildRouteMeta({
    title: seo.title,
    description: seo.description,
    lang,
    path,
    schemas: [buildBreadcrumbs(path, lang, seo.title)],
  })
}

export default function Booking() {
  const { pathname } = useLocation()
  return <BookingFormPage lang={pathname.startsWith('/en') ? 'en' : 'es'} />
}
