import { assertAdmin } from '../../lib/admin'
import { EDUCATION_ROLE_LABELS, MISSION_ROLE_LABELS } from '../../lib/constants'
import { mapMember } from '../../lib/mappers'
import { getSupabaseServiceClient } from '../../lib/supabase-server'

function decorateMember(member, departmentById) {
  const educationDepartment = departmentById[member.educationDepartmentId]
  const missionDepartment = departmentById[member.missionDepartmentId]

  return {
    ...member,
    educationDepartmentName: educationDepartment?.name || '',
    educationDepartmentCode: educationDepartment?.code || '',
    missionDepartmentName: missionDepartment?.name || '',
    missionDepartmentCode: missionDepartment?.code || '',
    educationRoleLabel: member.educationRole ? EDUCATION_ROLE_LABELS[member.educationRole] : '',
    missionRoleLabel: member.missionRole ? MISSION_ROLE_LABELS[member.missionRole] : ''
  }
}

export default async function handler(req, res) {
  const supabase = getSupabaseServiceClient()

  try {
    const departmentRes = await supabase.from('departments').select('id,code,name')
    if (departmentRes.error) throw departmentRes.error
    const departmentById = Object.fromEntries((departmentRes.data || []).map((item) => [item.id, item]))

    if (req.method === 'GET') {
      const token = String(req.query.token || '')

      if (req.query.all) {
        assertAdmin(req)
        const { data, error } = await supabase.from('members').select('*').order('created_at', { ascending: false })
        if (error) throw error
        return res.status(200).json({ data: (data || []).map((row) => decorateMember(mapMember(row), departmentById)) })
      }

      if (!token) {
        return res.status(200).json({ data: null })
      }

      const { data, error } = await supabase
        .from('members')
        .select('*')
        .eq('public_token', token)
        .maybeSingle()

      if (error) throw error
      if (!data) return res.status(200).json({ data: null })

      return res.status(200).json({ data: decorateMember(mapMember(data), departmentById) })
    }

    if (req.method === 'POST') {
      const {
        token,
        name,
        phone,
        educationDepartmentId,
        missionDepartmentId,
        educationRole,
        missionRole
      } = req.body || {}

      if (!name) {
        return res.status(400).json({ error: '이름은 필수입니다.' })
      }

      const payload = {
        name,
        phone: phone || null,
        education_department_id: educationDepartmentId || null,
        mission_department_id: missionDepartmentId || null,
        education_role: educationRole || null,
        mission_role: missionRole || null,
        state: 'active'
      }

      let saved

      if (token) {
        const existingRes = await supabase.from('members').select('*').eq('public_token', token).maybeSingle()
        if (existingRes.error) throw existingRes.error

        if (existingRes.data) {
          const updateRes = await supabase
            .from('members')
            .update(payload)
            .eq('id', existingRes.data.id)
            .select('*')
            .single()

          if (updateRes.error) throw updateRes.error
          saved = updateRes.data
        }
      }

      if (!saved) {
        const insertRes = await supabase
          .from('members')
          .insert(payload)
          .select('*')
          .single()

        if (insertRes.error) throw insertRes.error
        saved = insertRes.data
      }

      return res.status(200).json({ data: decorateMember(mapMember(saved), departmentById) })
    }

    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (error) {
    const statusCode = error.statusCode || 500
    return res.status(statusCode).json({ error: error.message || 'Failed to process members' })
  }
}
