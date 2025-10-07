Cypress.Commands.add('aiClick', (description) => {
    return cy.document().then(async (doc) => {
        const html = getSimplifiedHTML(doc);

        const selector = await findElementWithAI(description, html, 'click');
        return cy.get(selector).first().click();
    });
});

Cypress.Commands.add('aiType', (description, text) => {
    return cy.document().then(async (doc) => {
        const html = getSimplifiedHTML(doc);

        const selector = await findElementWithAI(description, html, 'type');
        return cy.get(selector).first().type(text);
    });
});

Cypress.Commands.add('aiVerify', (description) => {
    return cy.document().then(async (doc) => {
        const html = getSimplifiedHTML(doc);
        
        const selector = await findElementWithAI(description, html, 'verify');
        return cy.get(selector).should('be.visible');
    });
});

function getSimplifiedHTML(doc) {
    const body = doc.body.cloneNode(true);
    body.querySelectorAll('script, style, svg, path').forEach(el => el.remove());

    let html = body.innerHTML;
    html = html.replace(/style="[^"]*"/g, '');
    html = html.replace(/\s+/g, ' ').trim();

    return html;
}

async function findElementWithAI(description, html, action) {
    const apiKey = Cypress.env('OPENAI_API_KEY');

    if (!apiKey) {
        throw new Error('OPENAI_API_KEY not found in cypress.config.js');
    }

    if (!apiKey.startsWith('sk-')) {
        throw new Error('OPENAI_API_KEY appears invalid (should start with "sk-")');
    }

    const prompt = `You are a Cypress automation expert. Find the best CSS selector for this element.

User wants to ${action}: "${description}"

HTML of the page:
${html}

Return ONLY a valid CSS selector (like "#login-btn" or "button.submit" or "input[type='email']").
No explanations, no markdown, just the selector.

Rules:
- Prefer IDs first (#id)
- Then specific classes (.specific-class)
- For elements with tag and class, use: button.classname (NOT .button.classname)
- Avoid generic classes like .btn, .form-control
- Use attributes when helpful: input[type="password"]
- Keep it simple and resilient`;

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                temperature: 0,
                messages: [
                    {
                        role: 'system',
                        content: 'You are a Cypress test automation expert. Return only CSS selectors.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ]
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(`OpenAI Error: ${error.error?.message || response.statusText}`);
        }

        const data = await response.json();
        let selector = data.choices[0].message.content.trim();
        selector = selector.replace(/```css|```|`/g, '').trim();
        selector = cleanSelector(selector);

        return selector;

    } catch (error) {
        cy.log(`Error: ${error.message}`);
        throw error;
    }
}

function cleanSelector(selector) {
    selector = selector.replace(/['"]/g, '');
    selector = selector.replace(/^\.(button|input|select|textarea|a|div|span)\./, '$1.');
    selector = selector.replace(/\.{2,}/g, '.');

    return selector.trim();
}