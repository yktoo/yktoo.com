import { Paths } from '../support/util';

context('Site', () => {

    it('redirects to English by default', () => {
        cy.visit(Paths.home);
        // We should land in the English version
        cy.isAt(Paths.en.home);
    });

    it('shows a cookie consent bar until dismissed', () => {
        cy.clearCookie('cookieconsent_status');
        cy.visit(Paths.en.home);
        cy.get('.cc-window').should('contain.text', 'This website uses cookies.').should('be.visible')
            .contains('a', 'Got it!').click();
        cy.get('.cc-window').should('not.be.visible');

        // The choice is remembered
        cy.getCookie('cookieconsent_status').its('value').should('eq', 'dismiss');
        cy.reload();
        cy.get('#footer').should('exist');
        cy.get('.cc-window:visible').should('not.exist');
    });

    it('requests Google Analytics script in head', () => {
        cy.visit(Paths.en.home);
        // Check there's a script in the <head>
        cy.get('head > script[src^="https://www.googletagmanager.com/"]').should('have.attr', 'src', 'https://www.googletagmanager.com/gtag/js?id=G-XK4422MN2R');
        // Check the config is properly set on the page
        cy.window().should(w => expect((w as any).dataLayer.find(e => e[0] === 'config')[1]).eq('G-XK4422MN2R'));
    });
});
