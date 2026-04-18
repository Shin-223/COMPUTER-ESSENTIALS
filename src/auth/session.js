const KEY = 'computer-essentials.session.v1'

export function getSessionUserId() {
  return localStorage.getItem(KEY) || 'demo-user'
}

export function getSessionRole() {
  const userId = getSessionUserId()
  return userId === 'demo-admin' ? 'admin' : 'user'
}

export function getSessionHeaders() {
  return {
    'x-user-id': getSessionUserId(),
    'x-user-role': getSessionRole(),
  }
}
