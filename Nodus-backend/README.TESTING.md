Pruebas incluidas y cómo ejecutarlas

1) Requisitos
- Node 18+ (Node 24 en tu entorno)
- PostgreSQL/Neon accesible
- Haber ejecutado `npm install` en `Nodus-backend` y `frontend-nodus`

2) Scripts añadidos (Nodus-backend/package.json)
- `npm run test:unit` -> Ejecuta tests unitarios (Jest)
- `npm run test:integration` -> Ejecuta tests de integración (Jest + Supertest)
- `npm run test:all` -> Ejecuta todos los tests
- `npm run postman:run` -> Ejecuta colección Postman con Newman
- `npm run bench:autocannon` -> Ejecuta autocannon contra `/api/health`

3) Tests añadidos
- `tests/integration/health.test.js` -> GET /api/health
- `tests/integration/auth.integration.test.js` -> register y login full flow (crea y elimina usuario)
- `tests/unit/auth.service.test.js` -> test unitario sencillo para servicio de auth con mocks

4) Cómo ejecutar localmente
- Correr DB y backend (usa `.env` con Neon o `.env.test` para tests):

```bash
cd Nodus-backend
npm i
# sincronizar prisma (ya hecho si usaste prisma db push anteriormente)
npx prisma db push
npm run dev
```

- Ejecutar tests de integración (usa variables de `.env.test`)

```bash
# desde otra terminal
cd Nodus-backend
npm i
NODE_ENV=test npm run test:integration
```

- Ejecutar colección Postman (requiere newman instalado):

```bash
cd Nodus-backend
npm i
npm run postman:run
```

- Ejecutar benchmark rápido:

```bash
cd Nodus-backend
npm run bench:autocannon
```

5) Notas de seguridad
- `tests/integration/auth.integration.test.js` crea un usuario temporal y lo borra. Evita usar este test contra DB de producción.
