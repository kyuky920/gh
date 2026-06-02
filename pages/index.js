import Link from 'next/link'
import { useEffect, useState } from 'react'
import SectionCard from '../components/SectionCard'

export default function HomePage() {
  const [dashboard, setDashboard] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const memberToken = typeof window !== 'undefined' ? localStorage.getItem('gh_member_token') : ''
        const [dashboardRes, memberRes] = await Promise.all([
          fetch('/api/dashboard'),
          memberToken ? fetch(`/api/members?token=${encodeURIComponent(memberToken)}`) : Promise.resolve(null)
        ])

        const dashboardJson = await dashboardRes.json()
        setDashboard(dashboardJson.data)

        if (memberRes) {
          const memberJson = await memberRes.json()
          setProfile(memberJson.data || null)
        }
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const latestSermon = dashboard?.latestSermon

  return (
    <div className="stack">
      <section className="card app-hero">
        <div className="eyebrow">Android App Home</div>
        <h1>오늘의 경건 생활이 먼저 보이는 교회 앱</h1>
        <p>
          웹사이트처럼 메뉴를 나열하지 않고, 안드로이드 앱처럼 오늘 필요한 기능을 바로 누를 수 있게
          구성했습니다.
        </p>
        <div className="hero-focus-card">
          <p className="kicker">이번 주 말씀</p>
          <h2 className="panel-title">{latestSermon?.sermonTitle || latestSermon?.bibleReference || '말씀을 준비 중입니다.'}</h2>
          <p className="muted">
            {latestSermon?.cardVerse || '설교가 등록되면 이 영역에 핵심 구절과 묵상 진입 버튼이 표시됩니다.'}
          </p>
          <div className="btn-row">
            <Link href="/word" className="btn">말씀 묵상 시작</Link>
          </div>
        </div>
      </section>

      <section className="quick-grid">
        <Link href="/word" className="quick-card">
          <span className="quick-kicker">주간</span>
          <strong>금주의 말씀</strong>
          <p>주일 설교 본문, 요약, 나눔 질문</p>
        </Link>
        <Link href="/profile" className="quick-card">
          <span className="quick-kicker">내 정보</span>
          <strong>소속 등록</strong>
          <p>교육부서와 선교부서 설정</p>
        </Link>
        <Link href="/admin" className="quick-card">
          <span className="quick-kicker">운영</span>
          <strong>관리자 도구</strong>
          <p>회원, 설교, 운영 현황 관리</p>
        </Link>
      </section>

      <div className="grid-2">
        <SectionCard
          eyebrow="개인 경건"
          title="이번 주 사용 흐름"
          description="앱을 열면 말씀 묵상, 성경읽기, 개인 기록으로 자연스럽게 이어지도록 설계합니다."
        >
          <ul className="list">
            <li className="list-item">
              <strong>금주의 말씀 묵상</strong>
              <p className="muted">주일 설교를 평일 경건 생활로 연결합니다.</p>
            </li>
            <li className="list-item">
              <strong>일어나 빛을 발하는 하루</strong>
              <p className="muted">짧은 일일 묵상 기능을 다음 단계에서 붙일 수 있습니다.</p>
            </li>
            <li className="list-item">
              <strong>성경읽기 체크표</strong>
              <p className="muted">개인 읽기 계획과 체크 기록 구조를 준비했습니다.</p>
            </li>
          </ul>
        </SectionCard>

        <section className="card">
          <p className="kicker">앱 현황</p>
          <div className="stats-strip">
            <div className="metric compact">
              <span className="metric-label">회원</span>
              <span className="metric-value">{dashboard?.metrics?.memberCount ?? '-'}</span>
            </div>
            <div className="metric compact">
              <span className="metric-label">설교</span>
              <span className="metric-value">{dashboard?.metrics?.sermonCount ?? '-'}</span>
            </div>
            <div className="metric compact">
              <span className="metric-label">교육부</span>
              <span className="metric-value">{dashboard?.metrics?.educationMemberCount ?? '-'}</span>
            </div>
            <div className="metric compact">
              <span className="metric-label">선교부</span>
              <span className="metric-value">{dashboard?.metrics?.missionMemberCount ?? '-'}</span>
            </div>
          </div>
          <hr className="divider" />
          <ul className="list">
            {(dashboard?.featureChecklist || []).map((item) => (
              <li key={item.label} className="list-item">
                <strong>{item.label}</strong>
                <p className="muted">{item.description}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid-2">
        <section className="card">
          <p className="kicker">소속 기반 홈</p>
          <h2 className="panel-title">{profile ? `${profile.name}님 화면 미리보기` : '소속 기반 메뉴를 사용하려면 내 정보를 등록하세요.'}</h2>
          {loading ? (
            <div className="empty">불러오는 중...</div>
          ) : profile ? (
            <ul className="list">
              <li className="list-item">
                <strong>교육부 활동</strong>
                <p className="muted">
                  {profile.educationDepartmentName
                    ? `${profile.educationDepartmentName} · ${profile.educationRoleLabel || '역할 미지정'}`
                    : '소속 없음'}
                </p>
              </li>
              <li className="list-item">
                <strong>선교부 활동</strong>
                <p className="muted">
                  {profile.missionDepartmentName
                    ? `${profile.missionDepartmentName} · ${profile.missionRoleLabel || '역할 미지정'}`
                    : '소속 없음'}
                </p>
              </li>
              <li className="list-item">
                <strong>2청년부 셀모임</strong>
                <p className="muted">
                  {profile.educationDepartmentCode === 'edu_young_adult_2'
                    ? '셀모임과 셀조 편성 기능을 사용할 수 있습니다.'
                    : '2청년부 소속일 때 노출되도록 설계했습니다.'}
                </p>
              </li>
            </ul>
          ) : (
            <div className="empty">아직 등록된 개인 정보가 없습니다. 이름, 연락처, 소속부서를 먼저 입력하세요.</div>
          )}
        </section>

        <section className="card">
          <p className="kicker">안드로이드 앱 구성 원칙</p>
          <h2 className="panel-title">웹사이트형이 아니라 앱형으로</h2>
          <ul className="list">
            <li className="list-item">
              <strong>하단 탭 중심</strong>
              <p className="muted">상단 메뉴보다 하단 탭으로 주요 이동을 처리합니다.</p>
            </li>
            <li className="list-item">
              <strong>큰 터치 카드</strong>
              <p className="muted">한 손 조작을 고려해 기능 진입 버튼을 크게 배치합니다.</p>
            </li>
            <li className="list-item">
              <strong>오늘 해야 할 일 우선</strong>
              <p className="muted">공지보다 말씀과 출석, 셀모임 같은 액션을 먼저 보여줍니다.</p>
            </li>
          </ul>
        </section>
      </div>
    </div>
  )
}
