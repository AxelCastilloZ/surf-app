import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'

export interface PricingTier {
  id: string
  service_type: string
  min_participants: number
  max_participants: number
  price_per_person: number
  is_active: boolean
}

async function fetchPricingTiers(): Promise<PricingTier[]> {
  const { data, error } = await supabase
    .from('service_pricing_tiers')
    .select('id, service_type, min_participants, max_participants, price_per_person, is_active')
    .eq('is_active', true)
    .order('service_type', { ascending: true })
    .order('min_participants', { ascending: true })

  if (error) throw new Error('Error al cargar las tarifas')
  return (data ?? []) as PricingTier[]
}

export function usePricingTiers() {
  return useQuery({
    queryKey: ['pricing-tiers'],
    queryFn: fetchPricingTiers,
    staleTime: 1000 * 60 * 5,
  })
}
