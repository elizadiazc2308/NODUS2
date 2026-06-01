# 🐘 Guía de Configuración de PostgreSQL para Nodus

## Opción 1: Docker (Recomendado - La más fácil)

Si tienes Docker instalado, ejecuta este comando:

```bash
docker run --name postgres-nodus \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=nodus_test \
  -p 5432:5432 \
  -d postgres:15
```

Luego verifica que funciona:
```bash
docker exec postgres-nodus psql -U postgres -d nodus_test -c "SELECT version();"
```

## Opción 2: Instalar PostgreSQL Localmente (Windows)

### Paso 1: Descargar PostgreSQL
1. Ir a: https://www.postgresql.org/download/windows/
2. Descargar PostgreSQL 14 o superior
3. Ejecutar el instalador

### Paso 2: Durante la instalación
- **Usuario**: `postgres` (por defecto)
- **Contraseña**: Guárdala (la necesitarás)
- **Puerto**: `5432` (por defecto)
- **Locale**: Elegir tu idioma/región

### Paso 3: Crear la base de datos de pruebas

Opción A - Script automático:
```powershell
# Windows PowerShell
.\setup-postgres.bat
```

Opción B - Manualmente:
```powershell
# Abrir PowerShell como Administrador

# Conectarse a PostgreSQL
psql -U postgres

# Ejecutar en la consola psql:
CREATE DATABASE nodus_test;
\q  # Salir
```

Opción C - Usar pgAdmin (GUI):
1. Abrir pgAdmin (se instala con PostgreSQL)
2. Click derecho en "Databases" → Create → Database
3. Nombre: `nodus_test`
4. Click en Create

## Opción 3: WSL2 + PostgreSQL (Para desarrolladores de Windows)

```bash
# En WSL2
sudo apt update
sudo apt install postgresql postgresql-contrib

# Iniciar PostgreSQL
sudo service postgresql start

# Crear usuario y base de datos
sudo -u postgres createdb nodus_test
```

## Verificar que Todo Funciona

```bash
# Probar conexión a la base de datos
psql -U postgres -d nodus_test -c "SELECT version();"

# Deberías ver algo como:
# PostgreSQL 15.0 on x86_64-pc-linux-gnu, compiled by gcc...
```

## Configuración de Variables de Entorno

El archivo `.env.test` ya está configurado con:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/nodus_test
```

Si tu contraseña de PostgreSQL es diferente, actualiza este archivo:

```env
DATABASE_URL=postgresql://postgres:TU_CONTRASEÑA@localhost:5432/nodus_test
```

## Problemas Comunes

### Error: "psql: command not found" (en PowerShell)
**Solución**: Añade PostgreSQL al PATH o usa la ruta completa:
```powershell
# Ruta típica en Windows
"C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres
```

### Error: "FATAL: role 'postgres' does not exist"
**Solución**: Usa el usuario correcto (podría ser tu nombre de usuario)
```bash
psql -U tu_usuario -d nodus_test
```

### Error: "server doesn't listen"
**Solución**: PostgreSQL no está corriendo
```bash
# Iniciar PostgreSQL (si está instalado)
sudo service postgresql start  # Linux/WSL
# En Windows, PostgreSQL debería auto-iniciar
```

### Error: "database 'nodus_test' does not exist"
**Solución**: Crear la base de datos
```bash
psql -U postgres -c "CREATE DATABASE nodus_test;"
```

## Ejecutar las Pruebas

Una vez configurado PostgreSQL:

```bash
# Ir a la carpeta del backend
cd Nodus-backend

# Instalar dependencias (si no lo has hecho)
npm install

# Ejecutar los tests de integración
npm run test:integration

# Con cobertura
npm run test:coverage

# En modo watch (para desarrollo)
npm run test:watch
```

## Docker Compose (Alternativa Profesional)

Si prefieres usar docker-compose, crea un archivo `docker-compose.test.yml`:

```yaml
version: '3.8'
services:
  postgres-test:
    image: postgres:15
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: nodus_test
    ports:
      - "5432:5432"
    volumes:
      - postgres-test-data:/var/lib/postgresql/data

volumes:
  postgres-test-data:
```

Luego ejecuta:
```bash
docker-compose -f docker-compose.test.yml up -d
npm run test:integration
docker-compose -f docker-compose.test.yml down
```

---

**¿Necesitas ayuda?** Ejecuta los tests después de completar cualquier opción anterior:

```bash
npm run test:integration
```

Si hay errores de conexión, verifica tu `.env.test` y que PostgreSQL está corriendo.
