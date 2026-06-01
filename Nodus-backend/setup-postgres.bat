@echo off
REM Script para configurar PostgreSQL para pruebas de Nodus (Windows)

echo ========================================
echo 🐘 Configurando PostgreSQL para Nodus
echo ========================================
echo.

REM Verificar si PostgreSQL está en el PATH
where psql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ PostgreSQL no está instalado o no está en el PATH
    echo.
    echo Opciones de instalación:
    echo.
    echo 1. Descargar desde: https://www.postgresql.org/download/windows/
    echo    - Versión recomendada: PostgreSQL 14 o superior
    echo    - Durante la instalación, anota la contraseña del usuario 'postgres'
    echo.
    echo 2. Con Chocolatey:
    echo    choco install postgresql
    echo.
    echo 3. Con Docker (más fácil, sin instalar):
    echo    docker run --name postgres-nodus -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:15
    echo.
    pause
    exit /b 1
)

echo ✅ PostgreSQL encontrado
echo.

REM Crear la base de datos de pruebas
echo 📦 Creando base de datos 'nodus_test'...
psql -U postgres -tc "SELECT 1 FROM pg_database WHERE datname = 'nodus_test'" | grep -q 1 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ⚠️  Base de datos 'nodus_test' ya existe
) else (
    psql -U postgres -c "CREATE DATABASE nodus_test;"
    if %ERRORLEVEL% EQU 0 (
        echo ✅ Base de datos 'nodus_test' creada exitosamente
    ) else (
        echo ❌ Error al crear la base de datos
        echo Asegúrate de que PostgreSQL está corriendo y el usuario 'postgres' es accesible
        pause
        exit /b 1
    )
)

echo.
echo ========================================
echo ✅ PostgreSQL está configurado!
echo ========================================
echo.
echo Para verificar que todo funciona:
echo   psql -U postgres -d nodus_test -c "SELECT version();"
echo.
echo Para ejecutar los tests:
echo   npm run test:integration
echo.
pause
