import { Languages, Pages } from '../support/util';

context('Internationalisation', () => {

    it('switches language preserving the page', () => {
        cy.visit(`/en/${Pages.glossary}`);
        cy.get('#navbar').contains('a.nav-link', 'RU').click();
        cy.isAt(`/ru/${Pages.glossary}`);
        cy.get('html').should('have.attr', 'lang', 'ru');
        cy.get('#navbar').contains('a.nav-link', 'NL').click();
        cy.isAt(`/nl/${Pages.glossary}`);
        cy.get('#navbar').contains('a.nav-link', 'EN').click();
        cy.isAt(`/en/${Pages.glossary}`);
    });

    it('only offers existing translations', () => {
        // English-only page
        cy.visit(`/en/${Pages.privacy}`);
        cy.get('#navbar a[href*="/en/"]').should('exist');
        cy.get('#navbar a[href*="/ru/"], #navbar a[href*="/nl/"]').should('not.exist');
    });

    const dates = {
        en: 'Sunday December 18, 2016',
        ru: 'Воскресенье, 18 декабря 2016',
        nl: 'Zondag, 18 december 2016',
    };
    Languages.forEach(lang => {
        it(`localises dates (${lang})`, () => {
            cy.visit(`/${lang}/${Pages.post}`);
            cy.get('#blog-post-heading time').should('have.text', dates[lang]);
        });

        it(`links to the English privacy policy (${lang})`, () => {
            cy.visit(`/${lang}/`);
            cy.get('#footer a[href$="/about/privacy/"]').should('have.attr', 'href', `${Cypress.config('baseUrl')}/en/about/privacy/`);
        });
    });
});
