import { useEffect, useMemo, useState } from 'react'

function serviceLabel(service) {
  return service === 'afternoon' ? '주일 오후 예배' : '주일 오전 예배'
}

function renderSummary(summary) {
  if (!summary) return null
  if (typeof summary === 'string') return <p className="muted">{summary}</p>

  return (
    <div className="stack">
      {summary.key_point ? <div className="list-item"><strong>핵심</strong><p className="muted">{summary.key_point}</p></div> : null}
      {summary.overview ? <div className="list-item"><strong>개요</strong><p className="muted">{summary.overview}</p></div> : null}
      {Array.isArray(summary.sections) && summary.sections.length > 0 ? (
        <div className="stack">
          {summary.sections.map((section, index) => (
            <div key={`${section.title || 'section'}-${index}`} className="list-item">
              <strong>{section.title || `대지 ${index + 1}`}</strong>
              <p className="muted">{section.content || ''}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export default function WordPage() {
  const [sermons, setSermons] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/sermons')
        const json = await res.json()
        const next = json.data || []
        setSermons(next)
        if (next[0]) setSelectedId(next[0].id)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const selected = useMemo(
    () => sermons.find((sermon) => sermon.id === selectedId) || sermons[0] || null,
    [sermons, selectedId]
  )

  return (
    <div className="stack">
      <section className="card">
        <div className="eyebrow">금주의 말씀 묵상</div>
        <h1 className="section-title">주일 설교를 주중 경건 생활로 연결합니다.</h1>
        <p className="muted">
          설교 본문, 요약, 나눔 질문, 묵상 자료를 전교인이 공용으로 볼 수 있도록 구성했습니다.
        </p>
      </section>

      <div className="grid-2">
        <section className="card">
          <p className="kicker">말씀 목록</p>
          {loading ? (
            <div className="empty">불러오는 중...</div>
          ) : sermons.length === 0 ? (
            <div className="empty">등록된 설교가 없습니다. 관리자 화면에서 먼저 등록하세요.</div>
          ) : (
            <ul className="list">
              {sermons.map((sermon) => (
                <li key={sermon.id} className="list-item">
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ width: '100%', justifyContent: 'space-between' }}
                    onClick={() => setSelectedId(sermon.id)}
                  >
                    <span>{sermon.sermonTitle || sermon.bibleReference}</span>
                    <span>{serviceLabel(sermon.service)}</span>
                  </button>
                  <p className="muted">{sermon.week} · {sermon.bibleReference}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <p className="kicker">선택한 말씀</p>
          {!selected ? (
            <div className="empty">표시할 설교가 없습니다.</div>
          ) : (
            <div className="stack">
              <div>
                <h2 className="panel-title">{selected.sermonTitle || selected.bibleReference}</h2>
                <div className="inline-meta">
                  <span className="badge">{selected.week}</span>
                  <span className="badge">{serviceLabel(selected.service)}</span>
                  <span className="badge">{selected.bibleReference}</span>
                </div>
              </div>

              {selected.passage ? (
                <div className="list-item">
                  <strong>성경 본문</strong>
                  <p className="muted" style={{ whiteSpace: 'pre-wrap' }}>{selected.passage}</p>
                </div>
              ) : null}

              {selected.sermonSummary ? (
                <div>
                  <p className="panel-title" style={{ fontSize: 18 }}>말씀 요약</p>
                  {renderSummary(selected.sermonSummary)}
                </div>
              ) : null}

              {Array.isArray(selected.questions) && selected.questions.length > 0 ? (
                <div>
                  <p className="panel-title" style={{ fontSize: 18 }}>나눔 질문</p>
                  <ul className="list">
                    {selected.questions.map((question, index) => (
                      <li key={`${question.question || 'question'}-${index}`} className="list-item">
                        <strong>{question.question || `질문 ${index + 1}`}</strong>
                        {question.explanation ? <p className="muted">{question.explanation}</p> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {Array.isArray(selected.meditations) && selected.meditations.length > 0 ? (
                <div>
                  <p className="panel-title" style={{ fontSize: 18 }}>주간 묵상</p>
                  <ul className="list">
                    {selected.meditations.map((item, index) => (
                      <li key={`${item.day || 'day'}-${index}`} className="list-item">
                        <strong>{item.day}요일 · {item.focus || '묵상 구절'}</strong>
                        <p className="muted">{item.message || ''}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
