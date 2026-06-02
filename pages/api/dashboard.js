import { assertAdmin } from '../../lib/admin'
import { mapSermon } from '../../lib/mappers'
import { getSupabaseServiceClient } from '../../lib/supabase-server'

export default async function handler(req, res) {
  try {
    if (req.query.admin) {
      assertAdmin(req)
    }

    const supabase = getSupabaseServiceClient()

    const [membersRes, sermonsRes] = await Promise.all([
      supabase.from('members').select('id,education_department_id,mission_department_id', { count: 'exact' }),
      supabase.from('sermons').select('*').order('week', { ascending: false }).order('service', { ascending: true })
    ])

    if (membersRes.error) throw membersRes.error
    if (sermonsRes.error) throw sermonsRes.error

    const members = membersRes.data || []
    const sermons = (sermonsRes.data || []).map(mapSermon)

    const publicSermons = sermons.filter((sermon) => ['done', 'published'].includes(sermon.status))

    return res.status(200).json({
      data: {
        latestSermon: publicSermons[0] || sermons[0] || null,
        metrics: {
          memberCount: members.length,
          sermonCount: sermons.length,
          educationMemberCount: members.filter((member) => member.education_department_id).length,
          missionMemberCount: members.filter((member) => member.mission_department_id).length
        },
        featureChecklist: [
          {
            label: '금주의 말씀',
            description: '주일 오전/오후 설교를 등록하고 전교인 공용 화면에 노출합니다.'
          },
          {
            label: '내 정보 등록',
            description: '회원가입 없이 개인 정보를 저장하고 소속 기반 메뉴를 노출합니다.'
          },
          {
            label: '2청년부 셀모임',
            description: '셀조, 셀세션, 셀모임 메모를 담을 데이터 구조를 마련했습니다.'
          },
          {
            label: '부서 운영',
            description: '선교부 투표, 회비, 교육부 출석 테이블을 기본 스키마로 준비했습니다.'
          }
        ]
      }
    })
  } catch (error) {
    const statusCode = error.statusCode || 500
    return res.status(statusCode).json({ error: error.message || 'Failed to load dashboard' })
  }
}
