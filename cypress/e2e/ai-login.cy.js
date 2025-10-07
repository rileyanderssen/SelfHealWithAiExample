// npm run serve
// npm run test:open

describe('AI-Powered Login Tests', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should login using AI natural language', () => {
    // AI finds elements by description - no selectors needed!
    cy.aiType('the username input field', 'testuser');
    cy.aiType('the password input field', 'password123');
    cy.aiClick('the blue login button');
    
    // Verify success message appears
    cy.aiVerify('the success message');
  });

  it('should work with different descriptions', () => {
    // Try different ways of describing the same elements
    cy.aiType('username field', 'john_doe');
    cy.aiType('password field', 'secret123');
    cy.aiClick('login button');
    
    cy.contains('Login successful').should('be.visible');
  });

  it('should handle missing credentials', () => {
    cy.aiClick('the login button');
    
    // Should show an alert (Cypress auto-accepts alerts)
    cy.on('window:alert', (text) => {
      expect(text).to.contains('Please enter');
    });
  });
});