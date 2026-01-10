const fs = require('fs');
const yaml = require('js-yaml');
const path = require('path');

const args = process.argv.slice(2);
if (args.length === 0) {
	console.error('Usage: node generate.js <input.yaml> [output.html]');
	console.error('Example: node generate.js api.yaml documentation.html');
	process.exit(1);
}

const inputFile = args[0];
const outputFile = args[1] || 'index.html';

if (!fs.existsSync(inputFile)) {
	console.error(`Error: File '${inputFile}' not found!`);
	process.exit(1);
}

let data;
try {
	const fileContent = fs.readFileSync(inputFile, 'utf8');

	if (inputFile.endsWith('.json')) {
		data = JSON.parse(fileContent);
	} else {
		data = yaml.load(fileContent);
	}
} catch (error) {
	console.error('Error parsing file:', error.message);
	process.exit(1);
}

if (!data.project) {
	console.error('Error: Invalid structure. Must have "project" key.');
	process.exit(1);
}

const html = generateHTML(data);

try {
	fs.writeFileSync(outputFile, html, 'utf8');
	console.log(`✅ Documentation generated successfully!`);
	console.log(`📄 Output: ${path.resolve(outputFile)}`);
	if (data.structs) console.log(`📦 Structs documented: ${data.structs.length}`);
	if (data.functions) console.log(`📊 Functions documented: ${data.functions.length}`);
} catch (error) {
	console.error('Error writing file:', error.message);
	process.exit(1);
}

function generateHTML(data) {
	const {
		project,
		structs = [],
		functions = []
	} = data;

	return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=1200">
    <title>${escapeHtml(project.name)} - Documentation</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #2e2d2e;
            background: #f6f8fa;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: #121212;
            min-height: 100vh;
            box-shadow: 0 0 0 1px rgba(0,0,0,.05);
        }

        .header {
            background: #121212;
            border-bottom: 1px solid #1F2122;
            padding: 40px 40px 30px 40px;
        }

        .header h1 {
            font-size: 32px;
            margin-bottom: 8px;
            font-weight: 600;
            color: white;
        }

        .header p {
            font-size: 16px;
            color: #A3ACB6;
            margin-bottom: 16px;
        }

        .meta {
            display: flex;
            gap: 16px;
            flex-wrap: wrap;
        }

        .meta-item {
            background: #1F2122;
            padding: 6px 12px;
            border-radius: 6px;
            font-size: 13px;
            color: #A3ACB6;
            border: 1px solid #1F2122;
        }

        .sidebar {
            position: sticky;
            top: 0;
            background: #1F2122;
            border-right: 1px solid #1F2122;
            padding: 24px;
            overflow-y: auto;
            max-height: 100vh;
        }

        .main-content {
            display: grid;
            grid-template-columns: 250px 1fr;
        }

        .content {
            padding: 40px;
        }

        .nav-section {
            margin-bottom: 24px;
        }

        .nav-title {
            font-size: 12px;
            font-weight: 600;
            color: white;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
        }

        .nav-list {
            list-style: none;
        }

        .nav-list li {
            margin-bottom: 4px;
        }

        .nav-list a {
            color: #A3ACB6;
            text-decoration: none;
            font-size: 14px;
            display: block;
            padding: 4px 8px;
            border-radius: 4px;
            transition: all 0.2s;
        }

        .nav-list a:hover {
            color: #0366d6;
            background: white;
        }

        .section {
            margin-bottom: 48px;
        }

        .section-header {
            font-size: 24px;
            font-weight: 600;
            color: #24292e;
            margin-bottom: 24px;
            padding-bottom: 8px;
            border-bottom: 1px solid #1F2122;
        }

        .struct-item, .function-item {
            margin-bottom: 40px;
            padding: 24px;
            background: #1F2122;
            border: 1px solid #1F2122;
            border-radius: 6px;
        }

        .struct-item:target, .function-item:target {
            border-color: #0366d6;
            box-shadow: 0 0 0 3px rgba(3, 102, 214, 0.1);
        }

        .item-name {
            font-size: 20px;
            color: white;
            margin-bottom: 8px;
            font-weight: 600;
            font-family: 'SF Mono', 'Consolas', 'Liberation Mono', 'Menlo', monospace;
        }

        .item-desc {
            font-size: 15px;
            color: #white;
            margin-bottom: 20px;
            background: #1F2122;
        }

        .subsection-title {
            font-size: 14px;
            font-weight: 600;
            color: #white;
            margin: 20px 0 12px 0;
            text-transform: uppercase;
            font-size: 12px;
            letter-spacing: 0.5px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            background: #121212;
            border: 1px solid #121212;
            border-radius: 6px;
            overflow: hidden;
        }

        th {
            background: #1E1E1E;
            padding: 12px;
            text-align: left;
            font-weight: 600;
            font-size: 13px;
            color: #24292e;
            border-bottom: 1px solid #2a2d34;
        }

        td {
            padding: 12px;
            font-size: 13px;
            border-bottom: 1px solid #111827;
            color: white;
        }

        tr:last-child td {
            border-bottom: none;
        }

        code {
            background: #1F2122;
            padding: 3px 6px;
            border-radius: 3px;
            font-family: 'SF Mono', 'Consolas', 'Liberation Mono', 'Menlo', monospace;
            font-size: 12px;
            color: #e83e8c;
            border: 1px solid #111827;
        }

        pre {
            background: #111827;
            padding: 16px;
            border-radius: 6px;
            overflow-x: auto;
            font-size: 13px;
            line-height: 1.5;
            border: 1px solid #2a2d34;
            margin: 16px 0;
        }

        pre code {
            background: none;
            padding: 0;
            border: none;
            color: white;
        }

        .return-info {
            background: #111827;
            border: 1px solid #111827;
            padding: 16px;
            border-radius: 6px;
            margin: 16px 0;
        }

        .return-type {
            font-weight: 600;
            color: #24292e;
            font-size: 14px;
            margin-bottom: 4px;
        }

        .return-desc {
            color: white;
            font-size: 13px;
        }

        .footer {
            text-align: center;
            padding: 24px;
            background: #1F2122;
            color: white;
            font-size: 12px;
            border-top: 1px solid white;
        }

        @media (max-width: 968px) {
            .main-content {
                grid-template-columns: 1fr;
            }
            
            .sidebar {
                display: none;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${escapeHtml(project.name)}</h1>
            <p>${escapeHtml(project.description)}</p>
            <div class="meta">
                <div class="meta-item">Language: ${escapeHtml(project.language)}</div>
                ${project.version ? `<div class="meta-item">Version: ${escapeHtml(project.version)}</div>` : ''}
                ${project.author ? `<div class="meta-item">Author: ${escapeHtml(project.author)}</div>` : ''}
            </div>
        </div>

        <div class="main-content">
            <div class="sidebar">
                ${structs.length > 0 ? `
                    <div class="nav-section">
                        <div class="nav-title">Types & Structs</div>
                        <ul class="nav-list">
                            ${structs.map(s => `
                                <li><a href="#struct-${slugify(s.name)}">${escapeHtml(s.name)}</a></li>
                            `).join('')}
                        </ul>
                    </div>
                ` : ''}
                
                ${functions.length > 0 ? `
                    <div class="nav-section">
                        <div class="nav-title">Functions</div>
                        <ul class="nav-list">
                            ${functions.map(f => `
                                <li><a href="#func-${slugify(f.name)}">${escapeHtml(f.name)}()</a></li>
                            `).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>

            <div class="content">
                ${structs.length > 0 ? `
                    <div class="section">
                        <h2 class="section-header">Types & Structs</h2>
                        ${structs.map(s => generateStructSection(s)).join('')}
                    </div>
                ` : ''}

                ${functions.length > 0 ? `
                    <div class="section">
                        <h2 class="section-header">Functions</h2>
                        ${functions.map(f => generateFunctionSection(f)).join('')}
                    </div>
                ` : ''}
            </div>
        </div>

        <div class="footer">
            <p>Generated on ${new Date().toLocaleString()}</p>
        </div>
    </div>
</body>
</html>`;
}

function generateStructSection(struct) {
	return `
        <div class="struct-item" id="struct-${slugify(struct.name)}">
            <div class="item-name">${escapeHtml(struct.name)}</div>
            <div class="item-desc">${escapeHtml(struct.description)}</div>

            ${struct.fields && struct.fields.length > 0 ? `
                <div class="subsection-title">Fields</div>
                <table>
                    <thead>
                        <tr>
                            <th>Field</th>
                            <th>Type</th>
                            <th>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${struct.fields.map(field => `
                            <tr>
                                <td><code>${escapeHtml(field.name)}</code></td>
                                <td><code>${escapeHtml(field.type)}</code></td>
                                <td>${escapeHtml(field.description || '-')}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : ''}
        </div>
    `;
}

function generateFunctionSection(func) {
	return `
        <div class="function-item" id="func-${slugify(func.name)}">
            <div class="item-name">${escapeHtml(func.name)}()</div>
            <div class="item-desc">${escapeHtml(func.description)}</div>

            ${func.parameters && func.parameters.length > 0 ? `
                <div class="subsection-title">Parameters</div>
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Type</th>
                            <th>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${func.parameters.map(param => `
                            <tr>
                                <td><code>${escapeHtml(param.name)}</code></td>
                                <td><code>${escapeHtml(param.type || 'any')}</code></td>
                                <td>${escapeHtml(param.description || '-')}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : ''}

            ${func.returns ? `
                <div class="subsection-title">Returns</div>
                <div class="return-info">
                    <div class="return-type"><code>${escapeHtml(func.returns.type)}</code></div>
                    <div class="return-desc">${escapeHtml(func.returns.description)}</div>
                </div>
            ` : ''}

            ${func.example ? `
                <div class="subsection-title">Example</div>
                <pre><code>${escapeHtml(func.example)}</code></pre>
            ` : ''}
        </div>
    `;
}

function escapeHtml(text) {
	if (!text) return '';
	const map = {
		'&': '&amp;',
		'<': '&lt;',
		'>': '&gt;',
		'"': '&quot;',
		"'": '&#039;'
	};
	return String(text).replace(/[&<>"']/g, m => map[m]).replaceAll('\n', '<br>');
}

function slugify(text) {
	return text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}