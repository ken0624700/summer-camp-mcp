import { JSDOM } from 'jsdom';
import fs from 'fs/promises';

async function getVisibleText() {
    try {
        const html = await fs.readFile('camp.html', 'utf-8');
        const dom = new JSDOM(html);
        const document = dom.window.document;

        // Remove script and style elements
        const scripts = document.getElementsByTagName('script');
        const styles = document.getElementsByTagName('style');
        [...scripts, ...styles].forEach(el => el.remove());

        // Get visible text content and ensure spaces between text nodes
        const textNodes = document.body.querySelectorAll('*');
        const text = Array.from(textNodes)
            .map(node => node.textContent || node.innerText)
            .filter(text => text && text.trim())
            .join(' ');
        
        // Clean up whitespace
        return text.replace(/\s+/g, ' ').trim();
    } catch (error) {
        console.error('Error reading or parsing HTML:', error);
        return '';
    }
}

// Usage
getVisibleText().then(text => {
    console.log(text);
}).catch(err => {
    console.error(err);
});
