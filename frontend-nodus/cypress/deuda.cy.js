describe('Gestión de deudas', () => {
  it('Debe crear deuda correctamente', () => {

    cy.visit('http://localhost:5173/deudas');

    cy.get('input[name="monto"]').type('500000');
    cy.get('input[name="cuotas"]').type('5');

    cy.get('button[type="submit"]').click();

    cy.contains('Deuda creada');
  });
});