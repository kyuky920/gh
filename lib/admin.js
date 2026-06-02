export function assertAdmin(req) {
  const expected = process.env.ADMIN_SECRET
  const provided = req.headers['x-admin-secret'] || req.headers.authorization?.replace(/^Bearer\s+/i, '')

  if (!expected) {
    throw new Error('ADMIN_SECRET is required')
  }

  if (provided !== expected) {
    const error = new Error('Unauthorized')
    error.statusCode = 401
    throw error
  }
}
