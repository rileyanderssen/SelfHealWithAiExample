// Import AI commands
import './ai-commands';

// Optional: Add custom config
Cypress.on('uncaught:exception', (err, runnable) => {
  // Prevent Cypress from failing on uncaught exceptions
  return false;
});