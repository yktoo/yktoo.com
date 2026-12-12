/** Placeholder image, big enough to keep the layout realistic. */
const image = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="100%" height="100%" fill="#ccc"/></svg>';

/**
 * Answer every request to a third-party host locally, so that the tests neither depend on external services nor have
 * side effects there (such as reporting hits to Google Analytics or submitting the contact form).
 * Tests can override this by registering their own, more specific intercepts.
 */
export const stubExternalRequests = () => {
    const ownHost = new URL(Cypress.config('baseUrl')).host;
    cy.intercept({url: /^https?:\/\//}, req => {
        if (new URL(req.url).host === ownHost) {
            req.continue();
            return;
        }
        const accept = String(req.headers['accept'] ?? '');
        if (accept.startsWith('image/')) {
            req.reply({headers: {'content-type': 'image/svg+xml'}, body: image});
        } else if (accept.startsWith('text/css')) {
            req.reply({headers: {'content-type': 'text/css'}, body: ''});
        } else if (accept.startsWith('text/html')) {
            // Frame
            req.reply({headers: {'content-type': 'text/html'}, body: '<!DOCTYPE html><title>Stub</title>'});
        } else {
            // Script, font, XHR etc.
            req.reply({headers: {'content-type': 'text/javascript'}, body: ''});
        }
    });
};
