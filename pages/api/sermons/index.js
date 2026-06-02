import { assertAdmin } from '../../../lib/admin'
import { mapSermon } from '../../../lib/mappers'
import { getSupabaseServiceClient } from '../../../lib/supabase-server'

export default async function handler(req, res) {
  const supabase = getSupabaseServiceClient()

  try {
    if (req.method === 'GET') {
      let query = supabase.from('sermons').select('*').order('week', { ascending: false }).order('service', { ascending: true })

      if (!req.query.all) {
        query = query.in('status', ['done', 'published'])
      } else {
        assertAdmin(req)
      }

      const { data, error } = await query
      if (error) throw error
      return res.status(200).json({ data: (data || []).map(mapSermon) })
    }

    if (req.method === 'POST') {
      assertAdmin(req)
      const {
        week,
        service,
        bibleReference,
        sermonTitle,
        sermonPoints,
        sermonSummary,
        sermonRawText,
        passage,
        questions,
        meditations,
        cardVerse,
        status
      } = req.body || {}

      if (!week || !service || !bibleReference) {
        return res.status(400).json({ error: 'week, service, bibleReference는 필수입니다.' })
      }

      const payload = {
        week,
        service,
        bible_reference: bibleReference,
        sermon_title: sermonTitle || '',
        sermon_points: sermonPoints || '',
        sermon_summary: sermonSummary || null,
        sermon_raw_text: sermonRawText || '',
        passage: passage || '',
        questions: questions || [],
        meditations: meditations || [],
        card_verse: cardVerse || '',
        status: status || 'published',
        published_at: status === 'published' || !status ? new Date().toISOString() : null
      }

      const { data, error } = await supabase.from('sermons').upsert(payload, { onConflict: 'week,service' }).select('*').single()
      if (error) throw error
      return res.status(200).json({ data: mapSermon(data) })
    }

    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (error) {
    const statusCode = error.statusCode || 500
    return res.status(statusCode).json({ error: error.message || 'Failed to process sermons' })
  }
}
