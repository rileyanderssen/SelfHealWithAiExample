describe('Advanced AI Tests', () => {
    beforeEach(() => {
        cy.visit('/');
    });

    it('AI can find elements by color description', () => {
        cy.aiClick('the blue button');
        cy.wait(100);
    });

    it('AI can find elements by position', () => {
        cy.aiType('the first input field', 'testuser');
        cy.aiType('the second input field', 'password123');
        cy.aiClick('the button at the bottom');
    });

    it('AI can find elements by semantic meaning', () => {
        cy.aiType('username', 'testuser');
        cy.aiType('password', 'mypass');
        cy.aiClick('submit');
    });

    it('combines AI with regular Cypress commands', () => {
        // Use AI for tricky elements
        cy.aiType('the username field', 'testuser');

        // Use regular Cypress for everything else
        cy.get('#pass-input').type('password123');
        cy.get('button').click();

        cy.contains('successful').should('be.visible');
    });
});