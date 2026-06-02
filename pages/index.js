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
      <div className="hero">
        <section className="card">
          <div className="eyebrow">말씀 중심 · 모바일 우선 · 부서 연동</div>
          <h1>전교인이 함께 쓰는 교회 앱의 첫 운영 버전</h1>
          <p>
            홈페이지와 분리된 개인 경건 생활 중심 앱입니다. 주간 말씀 묵상, 부서 활동, 2청년부 셀모임,
            관리자 운영도구를 한 서비스 안에서 다룹니다.
          </p>
          <div className="btn-row">
            <Link href="/word" className="btn">금주의 말씀 보기</Link>
            <Link href="/profile" className="btn-ghost">내 정보 등록</Link>
            <Link href="/admin" className="btn-secondary">관리자 도구</Link>
          </div>
        </section>

        <section className="card stack">
          <div>
            <p className="kicker">이번 주 핵심</p>
            <h2 className="panel-title">{latestSermon?.sermonTitle || latestSermon?.bibleReference || '말씀을 준비 중입니다.'}</h2>
            <p className="muted">
              {latestSermon?.cardVerse || '설교 본문과 요약이 등록되면 이 영역에 핵심 구절이 표시됩니다.'}
            </p>
          </div>
          <div className="grid-2">
            <div className="metric">
              <span className="metric-label">등록 회원</span>
              <span className="metric-value">{dashboard?.metrics?.memberCount ?? '-'}</span>
            </div>
            <div className="metric">
              <span className="metric-label">등록 설교</span>
              <span className="metric-value">{dashboard?.metrics?.sermonCount ?? '-'}</span>
            </div>
          </div>
          <div className="inline-meta">
            <span className="badge">교육부 {dashboard?.metrics?.educationMemberCount ?? 0}명</span>
            <span className="badge">선교부 {dashboard?.metrics?.missionMemberCount ?? 0}명</span>
          </div>
        </section>
      </div>

      <div className="grid-3">
        <SectionCard
          eyebrow="1"
          title="금주의 말씀 묵상"
          description="주일 오전/오후 설교 본문, 요약, 나눔 질문을 공용으로 제공합니다."
          actions={<Link href="/word" className="btn">열기</Link>}
        />
        <SectionCard
          eyebrow="2"
          title="일어나 빛을 발하는 하루"
          description="일일 말씀 묵상 기능은 테이블까지 준비했고, 운영 콘텐츠만 채우면 이어서 확장할 수 있습니다."
          actions={<Link href="/admin" className="btn-ghost">관리에서 준비</Link>}
        />
        <SectionCard
          eyebrow="3"
          title="성경읽기 체크표"
          description="개인별 성경 읽기 계획과 체크 기록을 위한 스키마를 포함했습니다."
          actions={<Link href="/profile" className="btn-ghost">내 진행 보기</Link>}
        />
      </div>

      <div className="grid-2">
        <section className="card">
          <p className="kicker">내 소속 기반 바로가기</p>
          <h2 className="panel-title">{profile ? `${profile.name}님을 위한 메뉴` : '소속 기반 메뉴를 사용하려면 내 정보를 등록하세요.'}</h2>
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
          <p className="kicker">운영 준비 상태</p>
          <h2 className="panel-title">MVP 기능 묶음</h2>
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
    </div>
  )
}
