export function mapDepartment(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    type: row.type,
    isActive: row.is_active,
    sortOrder: row.sort_order
  }
}

export function mapMember(row) {
  return {
    id: row.id,
    publicToken: row.public_token,
    name: row.name,
    phone: row.phone || '',
    educationDepartmentId: row.education_department_id || '',
    missionDepartmentId: row.mission_department_id || '',
    educationRole: row.education_role || '',
    missionRole: row.mission_role || '',
    state: row.state,
    note: row.note || '',
    isProfilePublic: row.is_profile_public,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

export function mapSermon(row) {
  return {
    id: row.id,
    week: row.week,
    service: row.service,
    bibleReference: row.bible_reference,
    sermonTitle: row.sermon_title || '',
    sermonPoints: row.sermon_points || '',
    sermonSummary: row.sermon_summary || null,
    sermonRawText: row.sermon_raw_text || '',
    passage: row.passage || '',
    questions: row.questions || [],
    meditations: row.meditations || [],
    cardVerse: row.card_verse || '',
    status: row.status,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}
