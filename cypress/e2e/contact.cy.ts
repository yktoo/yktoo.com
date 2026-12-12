import { Languages, Pages } from '../support/util';

context('Contact form', () => {

    beforeEach(() => {
        // Never submit the form for real
        cy.intercept('POST', 'https://formspree.io/**', {
            headers: {'content-type': 'text/html'},
            body:    '<!DOCTYPE html><title>Stub</title>',
        }).as('submit');
    });

    const visit = (lang: string) => {
        cy.visit(`/${lang}/${Pages.contact}`);
        cy.get('#contact-form').should('have.attr', 'action').and('match', /^https:\/\/formspree\.io\/f\/\w+$/);
    };

    it('refuses to submit an empty form', () => {
        visit('en');
        cy.get('.invalid-feedback').should('not.be.visible');
        cy.get('#contact-submit-button').click();
        cy.get('#contact-form').should('have.class', 'was-validated');
        cy.get('.invalid-feedback').should('have.length', 3).and('be.visible');
        cy.get('@submit.all').should('have.length', 0);
    });

    it('refuses to submit an invalid email', () => {
        visit('en');
        cy.get('#contactform-name').type('John Doe');
        cy.get('#contactform-email').type('not-an-email');
        cy.get('#contactform-message').type('Hello');
        cy.get('#contact-submit-button').click();
        cy.get('#contactform-email').siblings('.invalid-feedback').should('be.visible');
        cy.get('#contactform-name').siblings('.invalid-feedback').should('not.be.visible');
        cy.get('@submit.all').should('have.length', 0);
    });

    Languages.forEach(lang =>
        it(`submits a valid form (${lang})`, () => {
            visit(lang);
            cy.get('#contactform-name').type('John Doe');
            cy.get('#contactform-email').type('john@example.com');
            cy.get('#contactform-subject').type('Greeting');
            cy.get('#contactform-message').type('Hello there');
            cy.get('#contact-submit-button').click();
            cy.wait('@submit').its('request.body').should(body =>
                expect(Object.fromEntries(new URLSearchParams(body))).to.deep.eq({
                    _language: lang,
                    name:      'John Doe',
                    email:     'john@example.com',
                    subject:   'Greeting',
                    message:   'Hello there',
                }));
        }));
});
