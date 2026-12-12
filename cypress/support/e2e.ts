import './commands'
import { stubExternalRequests } from './stubs';

// Uncaught exceptions on the page fail the test out of the box, but console errors don't: turn them into exceptions.
// (Checking them in an afterEach hook isn't an option, since a failing hook makes Cypress skip the rest of the spec.)
Cypress.on('window:before:load', win => {
    const original = win.console.error;
    win.console.error = (...args: unknown[]) => {
        original.apply(win.console, args);
        win.setTimeout(() => {
            throw new Error(`console.error() called: ${args.map(String).join(' ')}`);
        });
    };
});

beforeEach(() => {
    stubExternalRequests();
    // Prevent the cookie bar from covering the page. Tests for the bar itself need to clear this cookie
    cy.setCookie('cookieconsent_status', 'dismiss');
});
