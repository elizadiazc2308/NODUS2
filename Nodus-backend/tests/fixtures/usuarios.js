const testUsuarios = {
  usuario1: {
    email: 'usuario1@test.com',
    password: 'Password123!',
    nombre: 'Usuario Test 1',
    telefono: '+573001234567',
  },
  usuario2: {
    email: 'usuario2@test.com',
    password: 'Password456!',
    nombre: 'Usuario Test 2',
    telefono: '+573002234567',
  },
  usuarioInvalido: {
    email: 'invalid-email',
    password: '123',
    nombre: 'U',
  },
};

const testCuentas = {
  cuenta1: {
    nombre: 'Cuenta Ahorros',
    tipo: 'Debito',
    moneda: 'COP',
    saldo_inicial: 1000000,
    color: '#FF5733',
    icono: 'heart',
  },
  cuenta2: {
    nombre: 'Tarjeta Crédito',
    tipo: 'Credito',
    moneda: 'COP',
    cupo_total: 5000000,
    color: '#3366FF',
    icono: 'credit-card',
  },
};

const testCategorias = {
  ingreso: {
    nombre: 'Ingresos',
    tipo: 'Ingreso',
    color: '#00AA00',
    icono: 'arrow-down',
  },
  gasto: {
    nombre: 'Gastos',
    tipo: 'Gasto',
    color: '#FF0000',
    icono: 'arrow-up',
  },
  subcategoria: {
    nombre: 'Comida',
    tipo: 'Gasto',
    color: '#FFA500',
    icono: 'utensils',
  },
};

const testTransacciones = {
  transaccion1: {
    descripcion: 'Compra en supermercado',
    monto: 150000,
    tipo: 'Gasto',
    metodo_pago: 'Efectivo',
    notas: 'Compras de la semana',
  },
  transaccion2: {
    descripcion: 'Salario mensual',
    monto: 3000000,
    tipo: 'Ingreso',
    metodo_pago: 'Transferencia',
  },
};

const testDeudas = {
  deuda1: {
    concepto: 'Préstamo de Juan',
    monto: 500000,
    estado: 'Pendiente',
    tipo: 'Debe',
    notas: 'Pagar antes del 30 de junio',
  },
  deuda2: {
    concepto: 'Servicios Públicos',
    monto: 250000,
    estado: 'Pendiente',
    tipo: 'Debe',
  },
};

const testContactos = {
  contacto1: {
    nombre: 'Juan Pérez',
    email: 'juan@example.com',
    telefono: '+573115551234',
    tipo: 'Amigo',
  },
  contacto2: {
    nombre: 'María García',
    email: 'maria@example.com',
    telefono: '+573115552345',
    tipo: 'Familia',
  },
};

module.exports = {
  testUsuarios,
  testCuentas,
  testCategorias,
  testTransacciones,
  testDeudas,
  testContactos,
};
