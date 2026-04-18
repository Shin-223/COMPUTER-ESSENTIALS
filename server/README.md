# Server (MySQL + Google OAuth) - scaffold

This folder is a placeholder scaffold so you can add the backend later.

Planned endpoints (frontend already prepared to call these when `VITE_API_BASE_URL` is set):

- `GET /api/products`
- `POST /api/products` (admin)
- `DELETE /api/products/:id` (admin)
- `GET /api/categories`
- `POST /api/categories` (admin)
- `DELETE /api/categories/:id` (admin)
- `GET /api/orders/me` (user)
- `POST /api/orders` (user)
- `GET /api/orders` (admin)
- `PATCH /api/orders/:id` (admin)
- `GET /api/users` (admin)
- `PATCH /api/users/:id` (admin)

Auth planned:
- `GET /auth/google` (start OAuth)
- `GET /auth/google/callback`
- Cookie session

When you're ready, tell me and I’ll generate the full Express + MySQL implementation.
