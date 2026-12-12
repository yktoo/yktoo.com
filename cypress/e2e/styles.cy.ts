import { Paths } from '../support/util';

context('Styles', () => {

    beforeEach(() => cy.visit(Paths.en.home));

    it('loads icon fonts', () => {
        // A font is only loaded once used, so this also proves there are icons on the page
        cy.document().should(d => {
            const fonts = [...(d as any).fonts].filter(f => /font awesome/i.test(f.family));
            expect(fonts.map(f => f.status)).to.deep.eq(['loaded', 'loaded']);
        });
    });

    it('applies brand colours', () => {
        cy.get('.btn-outline-primary').first().should('have.css', 'color', 'rgb(8, 150, 100)');
    });

    it('fits the arrow into the scroll-to-top button', () => {
        cy.document().its('fonts.status').should('eq', 'loaded');
        cy.get('#btn-scroll-to-top').should(el => {
            const win = el[0].ownerDocument.defaultView;
            const style = win.getComputedStyle(el[0]);
            const ctx = el[0].ownerDocument.createElement('canvas').getContext('2d');
            ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const glyph = win.getComputedStyle(el[0], '::before').content.match(/^"(.)"/u)[1];
            const available = el[0].clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            // Allow for rounding of clientWidth
            expect(ctx.measureText(glyph).width, 'arrow width').to.be.gt(0).and.to.be.at.most(available + 1);
        });
    });
});
