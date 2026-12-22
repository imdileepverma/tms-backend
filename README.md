# Ticket Management System — NestJS Backend

API for the ticket management system. The Angular frontend lives in `../tms-frontend`.

## Features

- User registration and login (JWT)
- Role-based access (`Admin`, `Employee`)
- Ticket CRUD, search, filters, and pagination
- Comments on tickets
- Swagger API docs at `/api-docs`

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Configure environment (`.env`):

- `MONGODB_URI` — MongoDB connection string
- `PORT` — optional; defaults to `3000`

3. Start the API:

```bash
npm run start:dev
```

Server runs on `http://localhost:3000`. CORS is enabled for the Angular dev server on port `4200`.

## Scripts

```bash
npm run start        # development
npm run start:dev    # watch mode
npm run start:prod   # production
npm run test         # unit tests
npm run test:e2e     # e2e tests
```

## Notes

- New registrations are created as `Employee`.
- Only `Admin` users can create tickets.
- To promote a user to Admin, set their `role` field to `Admin` in MongoDB.