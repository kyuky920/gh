import { useEffect, useMemo, useState } from 'react'

const emptyForm = {
  week: '',
  service: 'morning',
  bibleReference: '',
  sermonTitle: '',
  sermonPoints: '',
  sermonRawText: '',
  passage: '',
  cardVerse: '',
  status: 'published'
}

function normalizeSummaryText(text) {
  return {
    key_point: text ? `${text.slice(0, 120)}${text.length > 120 ? '...' : ''}` : '',
    overview: text || '',
    sections: []
  }
}

export default function AdminPage() {
  const [secret, setSecret] = useState('')
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState('')
  const [dashboard, setDashboard] = useState(null)
  const [members, setMembers] = useState([])
  const [sermons, setSermons] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState('')

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('gh_admin_secret') : ''
    if (saved) {
      setSecret(saved)
      setReady(true)
    }
  }, [])

  async function loadAdminData(nextSecret) {
    const headers = { 'x-admin-secret': nextSecret }
    const [dashboardRes, membersRes, sermonsRes] = await Promise.all([
      fetch('/api/dashboard?admin=1', { headers }),
      fetch('/api/members?all=1', { headers }),
      fetch('/api/sermons?all=1', { headers })
    ])

    const [dashboardJson, membersJson, sermonsJson] = await Promise.all([
      dashboardRes.json(),
      membersRes.json(),
      sermonsRes.json()
    ])

    if (!dashboardRes.ok) throw new Error(dashboardJson.error || '대시보드 조회 실패')
    if (!membersRes.ok) throw new Error(membersJson.error || '회원 조회 실패')
    if (!sermonsRes.ok) throw new Error(sermonsJson.error || '설교 조회 실패')

    setDashboard(dashboardJson.data)
    setMembers(membersJson.data || [])
    setSermons(sermonsJson.data || [])
  }

  async function handleAccess(event) {
    event.preventDefault()
    setStatus('관리자 권한 확인 중...')
    try {
      await loadAdminData(secret)
      if (typeof window !== 'undefined') {
        localStorage.setItem('gh_admin_secret', secret)
      }
      setReady(true)
      setStatus('관리자 데이터가 로드되었습니다.')
    } catch (error) {
      setStatus(error.message || '접근에 실패했습니다.')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus(editingId ? '설교 수정 중...' : '설교 등록 중...')

    const payload = {
      ...form,
      sermonSummary: normalizeSummaryText(form.sermonPoints || form.sermonRawText),
      questions: [
        { question: '오늘 말씀에서 가장 마음에 남은 부분은 무엇인가요?', explanation: '말씀에 대한 첫 반응을 나누는 질문입니다.' },
        { question: '이번 주 삶의 자리에서 순종해야 할 한 가지는 무엇인가요?', explanation: '실천으로 이어지는 적용 질문입니다.' }
      ],
      meditations: [
        { day: '월', focus: form.bibleReference, message: '설교의 핵심을 다시 천천히 묵상해 보세요.' },
        { day: '화', focus: form.bibleReference, message: '말씀을 내 삶의 관계와 선택에 연결해 보세요.' }
      ]
    }

    const res = await fetch(editingId ? `/api/sermons/${editingId}` : '/api/sermons', {
      method: editingId ? 'PATCH' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-secret': secret
      },
      body: JSON.stringify(payload)
    })

    const json = await res.json()
    if (!res.ok) {
      setStatus(json.error || '저장에 실패했습니다.')
      return
    }

    setForm(emptyForm)
    setEditingId('')
    await loadAdminData(secret)
    setStatus(editingId ? '설교를 수정했습니다.' : '설교를 등록했습니다.')
  }

  async function handleDelete(id) {
    const ok = typeof window === 'undefined' ? true : window.confirm('이 설교를 삭제할까요?')
    if (!ok) return

    setStatus('설교 삭제 중...')
    const res = await fetch(`/api/sermons/${id}`, {
      method: 'DELETE',
      headers: {
        'x-admin-secret': secret
      }
    })
    const json = await res.json()
    if (!res.ok) {
      setStatus(json.error || '삭제에 실패했습니다.')
      return
    }
    await loadAdminData(secret)
    setStatus('설교를 삭제했습니다.')
  }

  const recentMembers = useMemo(() => members.slice(0, 8), [members])

  return (
    <div className="stack">
      <section className="card">
        <div className="eyebrow">관리자 도구</div>
        <h1 className="section-title">회원과 말씀 운영 도구</h1>
        <p className="muted">
          메인 관리자는 설교 콘텐츠를 입력하고, 회원 현황을 확인하고, 부서별 운영 구조를 점검할 수 있습니다.
        </p>
      </section>

      {!ready ? (
        <section className="card">
          <p className="kicker">접근 확인</p>
          <form className="stack" onSubmit={handleAccess}>
            <div className="field">
              <label htmlFor="admin-secret">관리자 비밀키</label>
              <input
                id="admin-secret"
                type="password"
                className="input"
                value={secret}
                onChange={(event) => setSecret(event.target.value)}
                placeholder="ADMIN_SECRET"
              />
            </div>
            <div className="btn-row">
              <button type="submit" className="btn">접속</button>
            </div>
            {status ? <p className="muted">{status}</p> : null}
          </form>
        </section>
      ) : (
        <>
          <div className="grid-3">
            <section className="card">
              <span className="metric-label">전체 회원</span>
              <span className="metric-value">{dashboard?.metrics?.memberCount ?? 0}</span>
            </section>
            <section className="card">
              <span className="metric-label">전체 설교</span>
              <span className="metric-value">{dashboard?.metrics?.sermonCount ?? 0}</span>
            </section>
            <section className="card">
              <span className="metric-label">이번 주 최신 설교</span>
              <span className="metric-value" style={{ fontSize: 18 }}>{dashboard?.latestSermon?.bibleReference || '없음'}</span>
            </section>
          </div>

          <div className="grid-2">
            <section className="card">
              <p className="kicker">말씀 자료 등록</p>
              <form className="stack" onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="week">주차</label>
                    <input
                      id="week"
                      className="input"
                      value={form.week}
                      onChange={(event) => setForm((prev) => ({ ...prev, week: event.target.value }))}
                      placeholder="2026-W23"
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="service">예배</label>
                    <select
                      id="service"
                      className="select"
                      value={form.service}
                      onChange={(event) => setForm((prev) => ({ ...prev, service: event.target.value }))}
                    >
                      <option value="morning">주일 오전</option>
                      <option value="afternoon">주일 오후</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="bibleReference">성경 본문</label>
                  <input
                    id="bibleReference"
                    className="input"
                    value={form.bibleReference}
                    onChange={(event) => setForm((prev) => ({ ...prev, bibleReference: event.target.value }))}
                    placeholder="이사야 60:1-3"
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="sermonTitle">설교 제목</label>
                  <input
                    id="sermonTitle"
                    className="input"
                    value={form.sermonTitle}
                    onChange={(event) => setForm((prev) => ({ ...prev, sermonTitle: event.target.value }))}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="sermonPoints">설교 대지 / 요약</label>
                  <textarea
                    id="sermonPoints"
                    className="textarea"
                    value={form.sermonPoints}
                    onChange={(event) => setForm((prev) => ({ ...prev, sermonPoints: event.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="passage">성경 본문 원문</label>
                  <textarea
                    id="passage"
                    className="textarea"
                    value={form.passage}
                    onChange={(event) => setForm((prev) => ({ ...prev, passage: event.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="sermonRawText">설교 원문</label>
                  <textarea
                    id="sermonRawText"
                    className="textarea"
                    value={form.sermonRawText}
                    onChange={(event) => setForm((prev) => ({ ...prev, sermonRawText: event.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cardVerse">핵심 구절</label>
                  <input
                    id="cardVerse"
                    className="input"
                    value={form.cardVerse}
                    onChange={(event) => setForm((prev) => ({ ...prev, cardVerse: event.target.value }))}
                  />
                </div>
                <div className="btn-row">
                  <button type="submit" className="btn">{editingId ? '수정 저장' : '새 설교 등록'}</button>
                  {editingId ? (
                    <button type="button" className="btn-ghost" onClick={() => { setEditingId(''); setForm(emptyForm) }}>
                      편집 취소
                    </button>
                  ) : null}
                </div>
                {status ? <p className="muted">{status}</p> : null}
              </form>
            </section>

            <section className="card">
              <p className="kicker">최근 회원</p>
              {recentMembers.length === 0 ? (
                <div className="empty">등록된 회원이 없습니다.</div>
              ) : (
                <ul className="list">
                  {recentMembers.map((member) => (
                    <li key={member.id} className="list-item">
                      <strong>{member.name}</strong>
                      <p className="muted">
                        {member.phone || '연락처 없음'} · {member.educationDepartmentName || '교육부 없음'} · {member.missionDepartmentName || '선교부 없음'}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="card">
            <p className="kicker">등록된 설교</p>
            {sermons.length === 0 ? (
              <div className="empty">아직 등록된 설교가 없습니다.</div>
            ) : (
              <ul className="list">
                {sermons.map((sermon) => (
                  <li key={sermon.id} className="list-item">
                    <strong>{sermon.sermonTitle || sermon.bibleReference}</strong>
                    <p className="muted">{sermon.week} · {sermon.service} · {sermon.bibleReference}</p>
                    <div className="btn-row">
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => {
                          setEditingId(sermon.id)
                          setForm({
                            week: sermon.week,
                            service: sermon.service,
                            bibleReference: sermon.bibleReference,
                            sermonTitle: sermon.sermonTitle,
                            sermonPoints: sermon.sermonPoints,
                            sermonRawText: sermon.sermonRawText,
                            passage: sermon.passage,
                            cardVerse: sermon.cardVerse,
                            status: sermon.status
                          })
                        }}
                      >
                        수정
                      </button>
                      <button type="button" className="btn-secondary" onClick={() => handleDelete(sermon.id)}>
                        삭제
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
