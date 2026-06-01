describe('Registrar transacción', () => {

  it('Debe registrar un gasto', () => {

    cy.visit('http://localhost:5173/transacciones');

    cy.get('select[name="tipo"]').select('Gasto');
    cy.get('input[name="monto"]').type('20000');

    cy.get('button[type="submit"]').click();

    cy.contains('Transacción registrada');

  });

});