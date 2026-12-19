import { useState, useMemo, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import { Loader2, CheckCircle, Mail, ChevronDown } from 'lucide-react'
import { buildBreadcrumbs } from '../shared/hooks/useSEO'
import Navbar from '../shared/components/Navbar'
import Footer from '../shared/components/Footer'
import TrustBadge from '../shared/components/TrustBadge'
import ReviewsList from '../shared/components/ReviewsList'
import { usePricingTiers } from '../shared/hooks/usePricingTiers'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

import { supabase } from '@/lib/supabase'

type Lang = 'es' | 'en'

const SERVICE_TYPES = ['surf_lesson', 'video_analysis', 'surf_trip'] as const

const BUSINESS_START = 6
const BUSINESS_END = 18

const TIME_OPTIONS: string[] = []
for (let h = BUSINESS_START; h < BUSINESS_END; h++) {
  TIME_OPTIONS.push(`${String(h).padStart(2, '0')}:00`)
  TIME_OPTIONS.push(`${String(h).padStart(2, '0')}:30`)
}

const i18n = {
  es: {
    seo: { title: 'Reservar', description: 'Reserva tu clase de surf en Nosara, Guanacaste, Costa Rica.' },
    title: 'Reservar',
    subtitle: 'Completa el formulario para reservar tu experiencia.',
    service: {
      label: 'Tipo de servicio',
      placeholder: 'Selecciona un servicio',
      surf_lesson: 'Clase de Surf',
      video_analysis: 'Video Análisis',
      surf_trip: 'Surf Trip',
    },
    date: { label: 'Fecha' },
    time: { label: 'Hora', placeholder: 'Selecciona una hora' },
    instructor: {
      label: 'Instructor (opcional)',
      any: 'Sin preferencia',
    },
    name: { label: 'Nombre completo', placeholder: 'Tu nombre' },
    email: { label: 'Correo electrónico', placeholder: 'tu@email.com' },
    phone: { label: 'Teléfono', placeholder: '+506 8888 8888' },
    country: { label: 'País', placeholder: 'Selecciona tu país' },
    language: { label: 'Idioma preferido', es: 'Español', en: 'Inglés' },
    participants: {
      label: 'Participantes',
      hint: 'Hasta 10 personas por reserva. ¿Son más? Hacé otra reserva o escribinos por WhatsApp y lo coordinamos.',
      max: 'Máximo 10 personas por reserva. Si son más, hacé una reserva adicional o contáctanos.',
    },
    medical: {
      label: 'Condición médica que quieras contarnos',
      placeholder: 'Ninguna / Asma / Problemas de espalda / etc.',
      privacy: 'Esta información es confidencial y solo se usa para tu seguridad durante la clase.',
    },
    notes: { label: 'Notas adicionales (opcional)', placeholder: 'Algo que quieras que sepamos...' },
    price: {
      label: 'Precio estimado',
      perPerson: '/persona',
      total: 'Total',
      loading: 'Calculando...',
      noTier: 'No hay tarifa configurada para este número de participantes. Contáctanos directamente.',
    },
    pricingTable: {
      title: 'Precio por persona según el grupo',
      subtitle: 'Mientras más personas, menos paga cada una.',
      group: 'Personas',
      perPerson: 'Precio por persona',
      none: 'Escribinos para conocer las tarifas de grupo de este servicio.',
      personOne: 'persona',
      personMany: 'personas',
    },
    policy: { label: 'He leído y acepto la', link: 'política de cancelación' },
    submit: 'Confirmar Reserva',
    submitting: 'Procesando...',
    success: {
      title: '¡Reserva Recibida!',
      message: 'Te hemos enviado un email de confirmación. Revisa tu bandeja de entrada (y spam) para confirmar tu reserva.',
      note: 'Tienes 48 horas para confirmar. Si no confirmas, la reserva se cancelará automáticamente.',
      home: 'Volver al inicio',
    },
    errors: {
      required: 'Este campo es obligatorio',
      email: 'Email inválido',
      pastDate: 'La fecha debe ser futura',
      policy: 'Debes aceptar la política de cancelación',
      server: 'Ocurrió un error. Intenta de nuevo.',
    },
  },
  en: {
    seo: { title: 'Book Now', description: 'Book your surf lesson in Nosara, Guanacaste, Costa Rica.' },
    title: 'Book Now',
    subtitle: 'Complete the form to book your experience.',
    service: {
      label: 'Service type',
      placeholder: 'Select a service',
      surf_lesson: 'Surf Lesson',
      video_analysis: 'Video Analysis',
      surf_trip: 'Surf Trip',
    },
    date: { label: 'Date' },
    time: { label: 'Time', placeholder: 'Select a time' },
    instructor: {
      label: 'Instructor (optional)',
      any: 'No preference',
    },
    name: { label: 'Full name', placeholder: 'Your name' },
    email: { label: 'Email', placeholder: 'you@email.com' },
    phone: { label: 'Phone', placeholder: '+1 555 123 4567' },
    country: { label: 'Country', placeholder: 'Select your country' },
    language: { label: 'Preferred language', es: 'Spanish', en: 'English' },
    participants: {
      label: 'Participants',
      hint: "Up to 10 people per booking. Bigger group? Make another booking or message us on WhatsApp and we'll arrange it.",
      max: 'Maximum 10 people per booking. For a larger group, make another booking or contact us.',
    },
    medical: {
      label: 'Any medical condition you want us to know about',
      placeholder: 'None / Asthma / Back problems / etc.',
      privacy: 'This information is confidential and only used for your safety during the lesson.',
    },
    notes: { label: 'Additional notes (optional)', placeholder: 'Anything you want us to know...' },
    price: {
      label: 'Estimated price',
      perPerson: '/person',
      total: 'Total',
      loading: 'Calculating...',
      noTier: 'No pricing available for this number of participants. Please contact us directly.',
    },
    pricingTable: {
      title: 'Price per person by group size',
      subtitle: 'The more people, the less each person pays.',
      group: 'People',
      perPerson: 'Price per person',
      none: 'Message us for group rates for this service.',
      personOne: 'person',
      personMany: 'people',
    },
    policy: { label: "I've read and accept the", link: 'cancellation policy' },
    submit: 'Confirm Booking',
    submitting: 'Processing...',
    success: {
      title: 'Booking Received!',
      message: "We've sent you a confirmation email. Check your inbox (and spam) to confirm your booking.",
      note: 'You have 48 hours to confirm. If not confirmed, the booking will be cancelled automatically.',
      home: 'Back to home',
    },
    errors: {
      required: 'This field is required',
      email: 'Invalid email',
      pastDate: 'Date must be in the future',
      policy: 'You must accept the cancellation policy',
      server: 'An error occurred. Please try again.',
    },
  },
}

const COUNTRIES = [
  'Argentina', 'Australia', 'Brasil', 'Canada', 'Chile', 'Colombia',
  'Costa Rica', 'Ecuador', 'El Salvador', 'España', 'Estados Unidos',
  'Francia', 'Guatemala', 'Honduras', 'Israel', 'Italia', 'México',
  'Nicaragua', 'Panamá', 'Perú', 'Portugal', 'Puerto Rico',
  'República Dominicana', 'United Kingdom', 'Uruguay', 'Venezuela',
]

interface PublicInstructor {
  id: string
  full_name: string
}

function usePublicInstructors() {
  return useQuery({
    queryKey: ['instructors-public'],
    queryFn: async (): Promise<PublicInstructor[]> => {
      const { data, error } = await supabase
        .from('instructors')
        .select('id, full_name')
        .eq('is_active', true)
        .order('full_name', { ascending: true })
      if (error) throw new Error(error.message)
      return (data ?? []) as PublicInstructor[]
    },
    staleTime: 1000 * 60 * 5,
  })
}

function getTodayStr() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
}

export default function BookingFormPage({ lang }: { lang: Lang }) {
  const t = i18n[lang]
  const [searchParams] = useSearchParams()
  const preselectedService = searchParams.get('service') as typeof SERVICE_TYPES[number] | null
  const preselectedInstructor = searchParams.get('instructor')
  const policyHref = lang === 'es' ? '/politicas' : '/en/policies'
  const homeHref = lang === 'es' ? '/' : '/en'

  const bookingPath = lang === 'es' ? '/reservar' : '/en/book'

  const schema = useMemo(() => z.object({
    service_type: z.enum(SERVICE_TYPES, { required_error: t.errors.required }),
    booking_date: z.string().min(1, t.errors.required).refine(
      (val) => val >= getTodayStr(),
      { message: t.errors.pastDate },
    ),
    start_time: z.string().min(1, t.errors.required),
    instructor_id: z.string().optional(),
    full_name: z.string().min(2, t.errors.required),
    email: z.string().email(t.errors.email),
    phone: z.string().optional(),
    country: z.string().optional(),
    language: z.enum(['es', 'en']).optional(),
    participants: z.number().int().min(1).max(10, t.participants.max).default(1),
    medical_notes: z.string().min(1, t.errors.required),
    notes: z.string().optional(),
    accept_policy: z.literal(true, { errorMap: () => ({ message: t.errors.policy }) }),
  }), [t])

  type FormValues = z.infer<typeof schema>

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      service_type: preselectedService && SERVICE_TYPES.includes(preselectedService) ? preselectedService : undefined,
      booking_date: '',
      start_time: '',
      instructor_id: preselectedInstructor ?? '',
      full_name: '',
      email: '',
      phone: '',
      country: '',
      language: lang,
      participants: 1,
      medical_notes: '',
      notes: '',
    },
  })

  const { register, handleSubmit, formState: { errors, isSubmitting } } = form

  const { data: instructors } = usePublicInstructors()
  const { data: pricingTiers, isLoading: tiersLoading } = usePricingTiers()

  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState('')

  const watchedService = form.watch('service_type')
  const watchedParticipants = form.watch('participants')

  const displayService = watchedService || 'surf_lesson'
  const tiersForService = (pricingTiers ?? []).filter((tier) => tier.service_type === displayService)

  const OPEN_TIER_MIN = 20
  function tierRangeLabel(min: number, max: number): string {
    if (max >= OPEN_TIER_MIN) return `${min}+ ${t.pricingTable.personMany}`
    const unit = max === 1 ? t.pricingTable.personOne : t.pricingTable.personMany
    return min === max ? `${min} ${unit}` : `${min}–${max} ${t.pricingTable.personMany}`
  }

  const [priceEstimate, setPriceEstimate] = useState<{ price_per_person: number; total_price: number } | null>(null)
  const [priceLoading, setPriceLoading] = useState(false)
  const [priceError, setPriceError] = useState('')

  useEffect(() => {
    if (!watchedService || !watchedParticipants || watchedParticipants < 1) {
      setPriceEstimate(null)
      setPriceError('')
      return
    }

    let cancelled = false
    setPriceLoading(true)
    setPriceError('')

    supabase
      .from('service_pricing_tiers')
      .select('price_per_person')
      .eq('service_type', watchedService)
      .eq('is_active', true)
      .lte('min_participants', watchedParticipants)
      .gte('max_participants', watchedParticipants)
      .single()
      .then(({ data: tier, error }) => {
        if (cancelled) return
        if (error || !tier) {
          setPriceEstimate(null)
          setPriceError(t.price.noTier)
          setPriceLoading(false)
          return
        }
        const pricePerPerson = Number(tier.price_per_person)
        setPriceEstimate({
          price_per_person: pricePerPerson,
          total_price: pricePerPerson * watchedParticipants,
        })
        setPriceLoading(false)
      })

    return () => { cancelled = true }
  }, [watchedService, watchedParticipants, t])

  async function onSubmit(data: FormValues) {
    setServerError('')

    const body = {
      full_name: data.full_name,
      email: data.email,
      phone: data.phone || undefined,
      country: data.country || undefined,
      language: data.language,
      service_type: data.service_type,
      booking_date: data.booking_date,
      start_time: data.start_time,
      participants: data.participants,
      medical_notes: data.medical_notes,
      notes: data.notes || undefined,
      instructor_id: data.instructor_id || undefined,
    }

    try {
      const { data, error } = await supabase.functions.invoke('create-booking', {
        body,
      })

      if (error) {
        setServerError(t.errors.server)
        return
      }

      if (data?.error) {
        setServerError(data.error)
        return
      }

      setSubmitted(true)
    } catch {
      setServerError(t.errors.server)
    }
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen flex-col bg-white font-body text-slate-900">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-20">
          <div className="w-full max-w-md text-center">
            <CheckCircle className="mx-auto h-16 w-16 text-emerald-500" />
            <h1 className="mt-4 font-display text-3xl font-bold text-slate-900">{t.success.title}</h1>
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-ocean-200 bg-ocean-50 p-4 text-left">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-ocean-600" />
              <p className="text-sm text-slate-700">{t.success.message}</p>
            </div>
            <p className="mt-4 text-sm text-slate-500">{t.success.note}</p>
            <Link
              to={homeHref}
              className="mt-8 inline-block rounded-full bg-ocean-500 px-8 py-3 font-semibold text-white transition hover:bg-ocean-600"
            >
              {t.success.home}
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-white font-body text-slate-900">
      <Navbar />

      <main className="flex-1 px-4 py-12 sm:py-20">
        <div className="mx-auto max-w-2xl">
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">{t.title}</h1>
          <p className="mt-2 text-slate-600">{t.subtitle}</p>

          {/* Social proof: compact Google rating badge (display only, no schema) */}
          <div className="mt-4">
            <TrustBadge lang={lang} />
          </div>

          {/* Group pricing table — shows that more people = cheaper per person */}
          <div className="mt-8 rounded-xl border border-ocean-200 bg-ocean-50/60 p-5">
            <h2 className="font-display text-lg font-semibold text-slate-900">{t.pricingTable.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{t.pricingTable.subtitle}</p>
            {tiersLoading ? (
              <p className="mt-3 text-sm text-slate-500">{t.price.loading}</p>
            ) : tiersForService.length > 0 ? (
              <table className="mt-4 w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500">
                    <th className="pb-2 font-medium">{t.pricingTable.group}</th>
                    <th className="pb-2 text-right font-medium">{t.pricingTable.perPerson}</th>
                  </tr>
                </thead>
                <tbody>
                  {tiersForService.map((tier) => {
                    const isCurrent =
                      watchedParticipants >= tier.min_participants &&
                      watchedParticipants <= tier.max_participants
                    return (
                      <tr
                        key={tier.id}
                        className={`border-t border-ocean-200/60 ${isCurrent ? 'bg-ocean-100/70' : ''}`}
                      >
                        <td className="rounded-l-md py-2 pl-2 text-slate-700">
                          {tierRangeLabel(tier.min_participants, tier.max_participants)}
                        </td>
                        <td className="rounded-r-md py-2 pr-2 text-right font-semibold text-ocean-700">
                          ${Number(tier.price_per_person).toFixed(0)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            ) : (
              <p className="mt-3 text-sm text-amber-700">{t.pricingTable.none}</p>
            )}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-10 space-y-6">

            {/* Service type */}
            <div className="space-y-2">
              <Label>{t.service.label}</Label>
              <div className="relative">
                <select
                  {...register('service_type')}
                  className="flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 pr-8 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">{t.service.placeholder}</option>
                  {SERVICE_TYPES.map(st => (
                    <option key={st} value={st}>{t.service[st]}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
              {errors.service_type && <p className="text-sm text-red-500">{errors.service_type.message}</p>}
            </div>

            {/* Date & Time */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{t.date.label}</Label>
                <Input type="date" min={getTodayStr()} {...register('booking_date')} />
                {errors.booking_date && <p className="text-sm text-red-500">{errors.booking_date.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>{t.time.label}</Label>
                <div className="relative">
                  <select
                    {...register('start_time')}
                    className="flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 pr-8 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">{t.time.placeholder}</option>
                    {TIME_OPTIONS.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
                {errors.start_time && <p className="text-sm text-red-500">{errors.start_time.message}</p>}
              </div>
            </div>

            {/* Instructor (optional) */}
            {instructors && instructors.length > 0 && (
              <div className="space-y-2">
                <Label>{t.instructor.label}</Label>
                <div className="relative">
                  <select
                    {...register('instructor_id')}
                    className="flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 pr-8 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">{t.instructor.any}</option>
                    {instructors.map(inst => (
                      <option key={inst.id} value={inst.id}>{inst.full_name}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            )}

            <hr className="border-slate-200" />

            {/* Name & Email */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{t.name.label}</Label>
                <Input {...register('full_name')} placeholder={t.name.placeholder} />
                {errors.full_name && <p className="text-sm text-red-500">{errors.full_name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>{t.email.label}</Label>
                <Input type="email" {...register('email')} placeholder={t.email.placeholder} />
                {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
              </div>
            </div>

            {/* Phone & Country */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{t.phone.label}</Label>
                <Input type="tel" {...register('phone')} placeholder={t.phone.placeholder} />
              </div>
              <div className="space-y-2">
                <Label>{t.country.label}</Label>
                <div className="relative">
                  <select
                    {...register('country')}
                    className="flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 pr-8 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">{t.country.placeholder}</option>
                    {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>

            {/* Language & Participants */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{t.language.label}</Label>
                <div className="relative">
                  <select
                    {...register('language')}
                    className="flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 pr-8 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="es">{t.language.es}</option>
                    <option value="en">{t.language.en}</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>{t.participants.label}</Label>
                <Input type="number" min={1} max={10} {...register('participants', { valueAsNumber: true })} />
                <p className="text-xs text-slate-500">{t.participants.hint}</p>
                {errors.participants && <p className="text-sm text-red-500">{errors.participants.message}</p>}
              </div>
            </div>

            {/* Price estimate */}
            {(priceEstimate || priceLoading || priceError) && (
              <div className="rounded-xl border border-ocean-200 bg-ocean-50 p-4">
                {priceLoading ? (
                  <p className="text-sm text-slate-500">{t.price.loading}</p>
                ) : priceError ? (
                  <p className="text-sm text-amber-700">{priceError}</p>
                ) : priceEstimate ? (
                  <div className="flex items-baseline justify-between">
                    <div>
                      <p className="text-sm text-slate-600">
                        ${priceEstimate.price_per_person.toFixed(2)}{t.price.perPerson}
                        {watchedParticipants > 1 && ` × ${watchedParticipants}`}
                      </p>
                    </div>
                    <p className="text-lg font-bold text-ocean-700">
                      {t.price.total}: ${priceEstimate.total_price.toFixed(2)}
                    </p>
                  </div>
                ) : null}
              </div>
            )}

            {/* Medical notes */}
            <div className="space-y-2">
              <Label>{t.medical.label} *</Label>
              <Textarea {...register('medical_notes')} placeholder={t.medical.placeholder} rows={2} />
              <p className="text-xs text-slate-400">{t.medical.privacy}</p>
              {errors.medical_notes && <p className="text-sm text-red-500">{errors.medical_notes.message}</p>}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>{t.notes.label}</Label>
              <Textarea {...register('notes')} placeholder={t.notes.placeholder} rows={2} />
            </div>

            {/* Policy */}
            <div className="space-y-1">
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  {...register('accept_policy')}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-ocean-600 focus:ring-ocean-500"
                />
                <span className="text-slate-600">
                  {t.policy.label}{' '}
                  <Link to={policyHref} className="font-medium text-ocean-600 underline hover:text-ocean-700" target="_blank">
                    {t.policy.link}
                  </Link>
                </span>
              </label>
              {errors.accept_policy && <p className="text-sm text-red-500">{errors.accept_policy.message}</p>}
            </div>

            {serverError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-coral-500 px-8 py-3 font-semibold text-white transition hover:bg-coral-600 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? t.submitting : t.submit}
            </button>
          </form>

          {/* Real Google reviews as social proof near the booking action */}
          <div className="mt-16">
            <ReviewsList
              lang={lang}
              title={lang === 'es' ? 'Lo que dicen nuestros surfers' : 'What our surfers say'}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
