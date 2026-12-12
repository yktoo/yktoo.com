export const Languages = ['en', 'ru', 'nl'] as const;

export type Language = typeof Languages[number];

export const Paths = {
    home: '/',
    en: {
        home: '/en/',
    },
}

/** Old pages whose content isn't expected to change. Paths are relative to the language root. */
export const Pages = {
    contact:     'about/contact/',
    /** English-only page. */
    privacy:     'about/privacy/',
    glossary:    'glossary/',
    /** Post available in all languages. */
    post:        'blog/post/2016/12/18-santa-run-houten/',
    /** Permalink of the same post, handled by a Netlify redirect. */
    postShort:   'blog/post/0301',
    /** Post with an image carousel (English). */
    galleryPost: 'blog/post/2022/01/04-mum/',
    /** Track with chords (English). */
    chordsTrack: 'radiolaria/tracks/mill/',
    /** Album with several playable tracks (English). */
    album:       'radiolaria/miscellaneous/',
}
