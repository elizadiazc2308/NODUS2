Resumen de pruebas añadidas y cómo ejecutarlas

BACKEND (Nodus-backend):
- Unit tests (Jest): `npm run test:unit`
- Integration tests (Jest+Supertest): `npm run test:integration` (uses .env.test)
- All tests: `npm run test:all`
- Postman collection: `npm run postman:run` (requires newman)
- Benchmark: `npm run bench:autocannon`

FRONTEND (frontend-nodus):
- Component unit tests (Vitest): `npm run test:unit`
- E2E (Playwright): `npm run test:e2e`

Notes:
- Run backend first: `cd Nodus-backend && npm run dev`
- Run frontend for Playwright: `cd frontend-nodus && npm run dev`
