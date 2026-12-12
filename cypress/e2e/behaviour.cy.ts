import { Pages, Paths } from '../support/util';

context('Behaviour', () => {

    it('opens and closes image lightbox', () => {
        cy.visit(Paths.en.home + Pages.post);
        cy.get('.image-popup').first().click();
        cy.get('.mfp-wrap img.mfp-img').should('have.attr', 'src').and('match', /^https:\/\/res\.cloudinary\.com\//);
        cy.get('.mfp-wrap img.mfp-img').should(el => expect((el[0] as HTMLImageElement).naturalWidth).to.be.gt(0));
        cy.get('.mfp-wrap .mfp-close').click();
        cy.get('.mfp-wrap').should('not.exist');
    });

    it('switches carousel slides', () => {
        cy.visit(Paths.en.home + Pages.galleryPost);
        cy.get('.carousel').first().within(() => {
            cy.get('.carousel-item').first().should('have.class', 'active');
            cy.get('.carousel-control-next').click();
            cy.get('.carousel-item').eq(1).should('have.class', 'active');
            cy.get('.carousel-item').first().should('not.have.class', 'active');
        });
    });

    it('scrolls to top', () => {
        cy.visit(Paths.en.home);
        cy.get('#btn-scroll-to-top').should('not.be.visible');
        cy.scrollTo(0, 1500);
        cy.get('#btn-scroll-to-top').should('be.visible').click();
        cy.window().its('scrollY').should('eq', 0);
        cy.get('#btn-scroll-to-top').should('not.be.visible');
    });

    it('copies permalink', () => {
        cy.visit(Paths.en.home + Pages.post);
        cy.window().then(w => cy.stub(w.navigator.clipboard, 'writeText').as('writeText').resolves());
        cy.get('.copy-link').click();
        cy.get('.tooltip').should('contain.text', 'Copied!');
        cy.get('@writeText').should('have.been.calledOnceWith', Cypress.config('baseUrl') + Paths.en.home + Pages.postShort);
        // The tooltip goes away by itself
        cy.get('.tooltip').should('not.exist');
    });

    it('filters glossary', () => {
        cy.visit(Paths.en.home + Pages.glossary);
        cy.get('.filterable').its('length').should('be.gt', 10);

        // The filter is case-insensitive
        cy.get('#filterBox').type('aow-LEEFTIJD');
        cy.get('.filterable.d-none').should('exist');
        cy.get('.filterable:visible').should('have.length.at.least', 1)
            .each(el => expect(el.text().toLowerCase()).to.contain('aow-leeftijd'));

        // No match
        cy.get('#filterBox').clear().type('no such term');
        cy.get('.filterable:visible').should('not.exist');

        // Reset
        cy.get('#filterBox').clear();
        cy.get('.filterable.d-none').should('not.exist');
    });
});
