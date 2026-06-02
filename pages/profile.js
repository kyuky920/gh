import { useEffect, useMemo, useState } from 'react'
import { EDUCATION_ROLE_LABELS, MISSION_ROLE_LABELS } from '../lib/constants'

const initialForm = {
  name: '',
  phone: '',
  educationDepartmentId: '',
  missionDepartmentId: '',
  educationRole: '',
  missionRole: ''
}

export default function ProfilePage() {
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState(initialForm)
  const [savedMember, setSavedMember] = useState(null)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const memberToken = typeof window !== 'undefined' ? localStorage.getItem('gh_member_token') : ''
      const departmentsRes = await fetch('/api/departments')
      const departmentsJson = await departmentsRes.json()
      setDepartments(departmentsJson.data || [])

      if (memberToken) {
        const memberRes = await fetch(`/api/members?token=${encodeURIComponent(memberToken)}`)
        const memberJson = await memberRes.json()
        if (memberJson.data) {
          const member = memberJson.data
          setSavedMember(member)
          setForm({
            name: member.name || '',
            phone: member.phone || '',
            educationDepartmentId: member.educationDepartmentId || '',
            missionDepartmentId: member.missionDepartmentId || '',
            educationRole: member.educationRole || '',
            missionRole: member.missionRole || ''
          })
        }
      }

      setLoading(false)
    }

    load()
  }, [])

  const educationDepartments = useMemo(
    () => departments.filter((department) => department.type === 'education'),
    [departments]
  )

  const missionDepartments = useMemo(
    () => departments.filter((department) => department.type === 'mission'),
    [departments]
  )

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('저장 중...')

    const memberToken = typeof window !== 'undefined' ? localStorage.getItem('gh_member_token') : ''

    const res = await fetch('/api/members', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        token: memberToken || undefined,
        ...form
      })
    })

    const json = await res.json()

    if (!res.ok) {
      setStatus(json.error || '저장에 실패했습니다.')
      return
    }

    if (typeof window !== 'undefined' && json.data?.publicToken) {
      localStorage.setItem('gh_member_token', json.data.publicToken)
    }

    setSavedMember(json.data)
    setStatus('저장되었습니다.')
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="eyebrow">개인 정보 등록</div>
        <h1 className="section-title">회원가입 없이 개인 정보를 등록합니다.</h1>
        <p className="muted">
          이름, 연락처, 소속 부서만 입력하면 서버가 내부 식별값으로 사용자 상태를 관리합니다.
        </p>
      </section>

      <div className="grid-2">
        <section className="card">
          <p className="kicker">내 정보 입력</p>
          {loading ? (
            <div className="empty">불러오는 중...</div>
          ) : (
            <form className="stack" onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="name">이름</label>
                  <input
                    id="name"
                    className="input"
                    value={form.name}
                    onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="phone">연락처</label>
                  <input
                    id="phone"
                    className="input"
                    value={form.phone}
                    onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                    placeholder="010-0000-0000"
                  />
                </div>
                <div className="field">
                  <label htmlFor="educationDepartmentId">교육부서</label>
                  <select
                    id="educationDepartmentId"
                    className="select"
                    value={form.educationDepartmentId}
                    onChange={(event) => setForm((prev) => ({ ...prev, educationDepartmentId: event.target.value }))}
                  >
                    <option value="">선택 안 함</option>
                    {educationDepartments.map((department) => (
                      <option key={department.id} value={department.id}>{department.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="educationRole">교육부 역할</label>
                  <select
                    id="educationRole"
                    className="select"
                    value={form.educationRole}
                    onChange={(event) => setForm((prev) => ({ ...prev, educationRole: event.target.value }))}
                  >
                    <option value="">선택 안 함</option>
                    {Object.entries(EDUCATION_ROLE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="missionDepartmentId">선교부서</label>
                  <select
                    id="missionDepartmentId"
                    className="select"
                    value={form.missionDepartmentId}
                    onChange={(event) => setForm((prev) => ({ ...prev, missionDepartmentId: event.target.value }))}
                  >
                    <option value="">선택 안 함</option>
                    {missionDepartments.map((department) => (
                      <option key={department.id} value={department.id}>{department.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="missionRole">선교부 역할</label>
                  <select
                    id="missionRole"
                    className="select"
                    value={form.missionRole}
                    onChange={(event) => setForm((prev) => ({ ...prev, missionRole: event.target.value }))}
                  >
                    <option value="">선택 안 함</option>
                    {Object.entries(MISSION_ROLE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="btn-row">
                <button className="btn" type="submit">저장</button>
              </div>
              {status ? <p className="muted">{status}</p> : null}
            </form>
          )}
        </section>

        <section className="card">
          <p className="kicker">현재 저장 상태</p>
          {!savedMember ? (
            <div className="empty">아직 저장된 정보가 없습니다.</div>
          ) : (
            <ul className="list">
              <li className="list-item">
                <strong>{savedMember.name}</strong>
                <p className="muted">{savedMember.phone || '연락처 미입력'}</p>
              </li>
              <li className="list-item">
                <strong>교육부서</strong>
                <p className="muted">{savedMember.educationDepartmentName || '없음'}</p>
              </li>
              <li className="list-item">
                <strong>선교부서</strong>
                <p className="muted">{savedMember.missionDepartmentName || '없음'}</p>
              </li>
              <li className="list-item">
                <strong>운영 상태</strong>
                <p className="muted">현재 상태는 `{savedMember.state}` 입니다. 관리자가 권한을 부여하면 부서별 화면이 확장됩니다.</p>
              </li>
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
