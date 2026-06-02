import { assertAdmin } from '../../../lib/admin'
import { mapSermon } from '../../../lib/mappers'
import { getSupabaseServiceClient } from '../../../lib/supabase-server'

export default async function handler(req, res) {
  const supabase = getSupabaseServiceClient()
  const { id } = req.query

  try {
    assertAdmin(req)

    if (req.method === 'PATCH') {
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

      const { data, error } = await supabase.from('sermons').update(payload).eq('id', id).select('*').single()
      if (error) throw error
      return res.status(200).json({ data: mapSermon(data) })
    }

    if (req.method === 'DELETE') {
      const { error } = await supabase.from('sermons').delete().eq('id', id)
      if (error) throw error
      return res.status(200).json({ ok: true })
    }

    res.setHeader('Allow', ['PATCH', 'DELETE'])
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (error) {
    const statusCode = error.statusCode || 500
    return res.status(statusCode).json({ error: error.message || 'Failed to process sermon item' })
  }
}
