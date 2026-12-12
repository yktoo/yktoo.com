import { Languages, Pages } from '../support/util';

context('SEO', () => {

    const baseUrl = Cypress.config('baseUrl');

    const parseXml = (body: string) => {
        const doc = new DOMParser().parseFromString(body, 'application/xml');
        expect(doc.querySelector('parsererror'), 'XML parse error').to.eq(null);
        return doc;
    };

    Languages.forEach(lang => context(lang, () => {

        it('has canonical link and metadata on a post', () => {
            const url = `${baseUrl}/${lang}/${Pages.post}`;
            cy.visit(url);
            cy.get('head link[rel=canonical]').should('have.length', 1).and('have.attr', 'href', url);
            cy.get('head meta[property="og:url"]').should('have.attr', 'content', url);
            cy.get('head meta[property="og:title"]').should('have.attr', 'content').and('contain', 'Santa Run Houten');
            cy.get('head script[type="application/ld+json"]').should('have.length', 1).then(el => {
                const ld = JSON.parse(el.text());
                expect(ld).to.include({'@type': 'BlogPosting', headline: 'Santa Run Houten', url});
                expect(ld.datePublished).to.match(/^2016-12-18T/);
                expect(ld.author.name).to.be.a('string').and.not.be.empty;
            });
        });

        it('links to all translations', () => {
            cy.visit(`/${lang}/${Pages.post}`);
            cy.get('head link[rel=alternate][hreflang]').should(els =>
                expect([...els].map(e => [e.getAttribute('hreflang'), e.getAttribute('href')]))
                    .to.have.deep.members(Languages.map(l => [l, `${baseUrl}/${l}/${Pages.post}`])));
        });

        ['', 'blog/series/comentario/'].forEach(path =>
            it(`has a valid RSS feed: /${path}`, () => {
                cy.visit(`/${lang}/${path}`);
                cy.get('head link[type="application/rss+xml"]').invoke('attr', 'href').then(href =>
                    cy.request(href).its('body').then(body => {
                        const items = [...parseXml(body).querySelectorAll('rss > channel > item')];
                        expect(items).to.have.length.gt(0);
                        items.forEach(item => {
                            expect(item.querySelector('title').textContent).to.match(/\S/);
                            expect(item.querySelector('link').textContent).to.contain(`${baseUrl}/${lang}/`);
                            expect(Date.parse(item.querySelector('pubDate').textContent)).to.be.gt(0);
                        });
                    }));
            }));

        it('lists translations in the sitemap', () => {
            cy.request(`/${lang}/sitemap.xml`).its('body').then(body => {
                const url = [...parseXml(body).querySelectorAll('url')]
                    .find(u => u.querySelector('loc').textContent === `${baseUrl}/${lang}/${Pages.post}`);
                expect(url, 'sitemap entry').not.to.eq(undefined);
                const links = [...url.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'link')]
                    .map(l => [l.getAttribute('hreflang'), l.getAttribute('href')]);
                expect(links).to.have.deep.members(Languages.map(l => [l, `${baseUrl}/${l}/${Pages.post}`]));
            });
        });
    }));

    it("doesn't link to translations on a single-language page", () => {
        cy.visit(`/en/${Pages.privacy}`);
        cy.get('head link[rel=canonical]').should('exist');
        cy.get('head link[hreflang]').should('not.exist');
    });

    it('refers to the sitemap in robots.txt', () => {
        cy.request('/robots.txt').its('body').should('contain', `Sitemap: ${baseUrl}/sitemap.xml`);
        cy.request('/sitemap.xml').its('body').then(body =>
            expect([...parseXml(body).querySelectorAll('sitemap > loc')].map(e => e.textContent))
                .to.have.members(Languages.map(l => `${baseUrl}/${l}/sitemap.xml`)));
    });
});
