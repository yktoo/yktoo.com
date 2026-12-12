import { Pages, Paths } from '../support/util';

context('Radiolaria', () => {

    context('audio player', () => {

        beforeEach(() => {
            // Don't play anything for real
            cy.visit(Paths.en.home + Pages.album, {
                onBeforeLoad: (w: any) => {
                    const proto = w.HTMLMediaElement.prototype;
                    cy.stub(proto, 'load').as('load');
                    cy.stub(proto, 'play').as('play').resolves();
                    cy.stub(proto, 'pause').as('pause');
                },
            });
            cy.get('a[type="audio/mpeg"]').as('tracks').should('have.length.gt', 2);
        });

        it('plays, pauses and resumes a track', () => {
            cy.get('@tracks').first().click().should('have.class', 'active');
            cy.get('@play').should('have.been.calledOnce');
            cy.get('@tracks').first().invoke('attr', 'href').then(href => cy.get('audio').should('have.attr', 'src', href));

            cy.get('@tracks').first().click().should('have.class', 'paused').and('not.have.class', 'active');
            cy.get('@pause').should('have.been.calledOnce');

            // Resuming mustn't load the track again
            cy.get('@tracks').first().click().should('have.class', 'active').and('not.have.class', 'paused');
            cy.get('@play').should('have.been.calledTwice');
            cy.get('@load').should('have.been.calledOnce');
        });

        it('has at most one active track', () => {
            cy.get('@tracks').first().click();
            cy.get('@tracks').eq(2).click().should('have.class', 'active');
            cy.get('@tracks').filter('.active, .paused').should('have.length', 1);
        });

        it('proceeds to the next track until the last one', () => {
            cy.get('@tracks').first().click();
            // The audio element is invisible, hence force
            cy.get('audio').trigger('ended', {force: true});
            cy.get('@tracks').first().should('not.have.class', 'active');
            cy.get('@tracks').eq(1).should('have.class', 'active');

            cy.get('@tracks').last().click().should('have.class', 'active');
            cy.get('audio').trigger('ended', {force: true});
            cy.get('@tracks').filter('.active, .paused').should('not.exist');
        });
    });

    it('toggles chords', () => {
        cy.visit(Paths.en.home + Pages.chordsTrack);
        cy.get('.chord').should('have.length.gt', 0).and('not.be.visible');
        cy.get('#btnChords').click().should('have.class', 'active');
        cy.get('.chord').should('be.visible');
        cy.get('#btnChords').click().should('not.have.class', 'active');
        cy.get('.chord').should('not.be.visible');
    });
});
