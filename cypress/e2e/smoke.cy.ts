import { Language, Languages, Pages } from '../support/util';

/** One page per layout, with the languages it's available in (all by default). */
const pages: { name: string; path: string; langs?: readonly Language[] }[] = [
    {name: 'home',              path: ''},
    {name: 'blog archive',      path: 'blog/archive/'},
    {name: 'blog FAQ',          path: 'blog/faq/'},
    {name: 'blog map',          path: 'blog/map/'},
    {name: 'blog subscription', path: 'blog/subscribe/'},
    {name: 'blog post',         path: Pages.post},
    {name: 'tag list',          path: 'blog/tags/'},
    {name: 'tag',               path: 'blog/tags/comentario/'},
    {name: 'series list',       path: 'blog/series/'},
    {name: 'series',            path: 'blog/series/comentario/'},
    {name: 'glossary',          path: Pages.glossary},
    {name: 'software list',     path: 'software/'},
    {name: 'software product',  path: 'software/ymuse/'},
    {name: 'videos',            path: 'video/'},
    {name: 'radiolaria',        path: 'radiolaria/'},
    {name: 'radiolaria tracks', path: 'radiolaria/tracks/'},
    {name: 'radiolaria track',  path: Pages.chordsTrack, langs: ['en', 'nl']},
    {name: 'radiolaria album',  path: Pages.album,       langs: ['en']},
    {name: 'about',             path: 'about/'},
    {name: 'contact',           path: Pages.contact},
    {name: 'search',            path: 'about/search/'},
    {name: 'privacy policy',    path: Pages.privacy,     langs: ['en']},
    {name: 'not found',         path: '404.html'},
];

context('Smoke', () => {

    pages.forEach(({name, path, langs = Languages}) =>
        langs.forEach(lang =>
            it(`renders ${name} (${lang})`, () => {
                // This also fails on a non-2xx status, script exceptions and console errors
                cy.visit(`/${lang}/${path}`);
                cy.get('html').should('have.attr', 'lang', lang);
                cy.title().should('match', /\S.*Yktoo/);
                cy.get('#navbar').should('be.visible').find('.navbar-brand').should('have.attr', 'href').and('match', new RegExp(`/${lang}/$`));
                cy.get('#page > .container-md').invoke('text').should('match', /\S/);
                cy.get('#footer').should('exist');
            })));
});
