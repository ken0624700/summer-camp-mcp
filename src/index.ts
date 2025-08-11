import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fetch from "node-fetch";
import fs from "fs/promises";
import { JSDOM } from "jsdom";

const server = new McpServer({
    name: "summer-camp-mcp",
    version: "1.0.0",
    capabilities: {
        resources: {},
        tools: {}
    }
});

server.tool(
    "get-camp-info",
    "Get information about the camp",
    {
        campUrl: z.string().describe("The URL of the camp")
    },
    async ({ campUrl }) => {
        const response = await fetch(campUrl);
        const data = await response.text();
        if (!data) {
            return {
                content: [{
                    type: "text",
                    text: "No data found"
                }]
            }
        }
        return {
            content: [{
                type: "text",
                text: await getVisibleText(data)
            }]
        };
    }
)

async function getVisibleText(htmlSource: string) {
    try {
        const dom = new JSDOM(htmlSource);
        const document = dom.window.document;

        // Remove script and style elements
        const scripts = document.getElementsByTagName('script');
        const styles = document.getElementsByTagName('style');
        [...scripts, ...styles].forEach(el => el.remove());

        // Get visible text content and ensure spaces between text nodes
        const textNodes = document.body.querySelectorAll('*');
        const text = Array.from(textNodes)
            .map(node => {
                const element = node as HTMLElement;
                if (element.tagName === 'IMG') {
                    return element.getAttribute('src') || '';
                }
                return element.textContent || element.innerText;
            })
            .filter(text => text && text.trim())
            .join(' ');
        
        // Clean up whitespace
        return text.replace(/\s+/g, ' ').trim();
    } catch (error) {
        console.error('Error reading or parsing HTML:', error);
        return '';
    }
}

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Summer Camp MCP Server running on stdio");
  }
  
main().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
});

