export function getRequestUser(req) {
  if (req.user) {
    return {
      id: req.user.id,
      role: req.user.role || 'user',
      email: req.user.email || null,
    }
  }

  const id = req.header('x-user-id') || 'demo-user'
  const role = req.header('x-user-role') || (id === 'demo-admin' ? 'admin' : 'user')
  return { id, role }
}

export function requireAdmin(req, res, next) {
  const user = getRequestUser(req)
  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }
  return next()
}
