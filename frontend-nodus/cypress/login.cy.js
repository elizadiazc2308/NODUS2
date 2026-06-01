describe('Login NODUS', () => {

  it('Debe iniciar sesión correctamente', () => {

    cy.visit('http://localhost:5173/login');

    cy.get('input[name="email"]').type('usuario@test.com');
    cy.get('input[name="password"]').type('123456');

    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/dashboard');

  });

});
