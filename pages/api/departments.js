import { getSupabaseServiceClient } from '../../lib/supabase-server'
import { mapDepartment } from '../../lib/mappers'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET'])
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const supabase = getSupabaseServiceClient()
    const { data, error } = await supabase
      .from('departments')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error) throw error

    return res.status(200).json({ data: (data || []).map(mapDepartment) })
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to load departments' })
  }
}
