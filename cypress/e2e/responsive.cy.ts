import { Pages, Paths } from '../support/util';

context('Responsive layout', () => {

    const paths = ['', Pages.post, Pages.galleryPost, Pages.glossary, 'software/ymuse/', Pages.album, Pages.contact];
    const viewports: [string, number, number][] = [['mobile', 375, 667], ['desktop', 1280, 900]];

    viewports.forEach(([name, width, height]) =>
        context(name, {viewportWidth: width, viewportHeight: height}, () =>
            paths.forEach(path =>
                it(`doesn't scroll horizontally: /en/${path}`, () => {
                    cy.visit(Paths.en.home + path);
                    cy.document().should(({documentElement: e}) =>
                        expect(e.scrollWidth, 'content width').to.be.at.most(e.clientWidth));
                }))));

    it('collapses the menu on mobile', {viewportWidth: 375, viewportHeight: 667}, () => {
        cy.visit(Paths.en.home);
        cy.get('#navbar-collapse').should('not.be.visible');
        cy.get('.navbar-toggler').click();
        cy.get('#navbar-collapse').should('be.visible').and('have.class', 'show').contains('a', 'Glossary').click();
        cy.isAt(Paths.en.home + Pages.glossary);
    });

    it('shows the menu on desktop', {viewportWidth: 1280}, () => {
        cy.visit(Paths.en.home);
        cy.get('.navbar-toggler').should('not.be.visible');
        cy.get('#navbar-collapse').should('be.visible');
    });

    it('expands table of contents on mobile', {viewportWidth: 375, viewportHeight: 667}, () => {
        cy.visit(Paths.en.home + Pages.post);
        cy.get('#article-toc-body').should('not.be.visible');
        cy.get('.article-toc .btn-collapse-toggler').click();
        cy.get('#article-toc-body').should('be.visible');
    });
});
