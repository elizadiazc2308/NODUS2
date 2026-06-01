#!/bin/bash

# Script para configurar PostgreSQL para pruebas de Nodus

echo "🐘 Configurando PostgreSQL para Nodus..."
echo ""

# Verificar si PostgreSQL está instalado
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL no está instalado."
    echo ""
    echo "Opciones de instalación:"
    echo ""
    echo "1. Windows: Descargar desde https://www.postgresql.org/download/windows/"
    echo "   Usar la versión recomendada (14+)"
    echo ""
    echo "2. Con Chocolatey (si está instalado):"
    echo "   choco install postgresql"
    echo ""
    echo "3. Con Docker (más fácil):"
    echo "   docker run --name postgres-nodus -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:15"
    echo ""
    exit 1
fi

echo "✅ PostgreSQL encontrado"
echo ""

# Crear la base de datos de pruebas
echo "📦 Creando base de datos 'nodus_test'..."
psql -U postgres -c "CREATE DATABASE nodus_test;" 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Base de datos 'nodus_test' creada exitosamente"
else
    echo "⚠️  Base de datos 'nodus_test' ya existe (está bien, continuando...)"
fi

echo ""
echo "✅ PostgreSQL está configurado!"
echo ""
echo "Para verificar que todo funciona:"
echo "  psql -U postgres -d nodus_test -c \"SELECT 1;\""
echo ""
echo "Para ejecutar los tests:"
echo "  npm run test:integration"
echo ""
