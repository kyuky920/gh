import { createClient } from '@supabase/supabase-js'
import { requireEnv } from './env'

let serviceClient

export function getSupabaseServiceClient() {
  if (serviceClient) return serviceClient

  serviceClient = createClient(
    requireEnv('NEXT_PUBLIC_SUPABASE_URL'),
    requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )

  return serviceClient
}
