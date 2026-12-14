# AGENTS.md

These are the file structure and organization rules for this project. Follow them every time you create or edit files. If a request conflicts with these rules, follow the rules and tell me why.

## Languages

Projects use HTML, CSS, JavaScript, React, or Python, depending on what I ask for. Match the structure below to the stack of the project.

## Root files

These files live in the project root, next to the `src` folder. Never move them into `src`.

- `index.html` is the main HTML file.
- `.gitignore` lists what git should skip. Always include `.env`, `node_modules`, and build output folders.
- `.env` holds secrets and environment settings, if the project has one. Never commit it and never print its contents.
- Config and package files (such as `package.json`) and the README.

## The src folder

All application code lives in a `src` folder at the project root.

## Inside `src` (JavaScript and React projects)

These files sit directly in `src`:

- `main.js` is the main JavaScript entry file. The root `index.html` loads it with a single script tag.
- `app.js` is the main app file.
- `styles.css` is the one and only stylesheet for the whole project.

Every component or feature gets its own folder inside `src`. Example: `src/Navbar/Navbar.js`. Each component folder holds only that component's JavaScript or React files. Do not create a separate CSS folder.

## Inside `src` (Python projects)

- Keep the entry point directly in `src`.
- Every module or feature gets its own folder inside `src`, with its own files in it.

## Separation rules

- Never write CSS inside HTML files. No `<style>` tags and no inline `style` attributes.
- Never write JavaScript inside HTML files, except the single script tag that loads the main JavaScript file.
- All styling goes in `src/styles.css`. Do not create other CSS files.
- HTML is for structure only, CSS is for styling only, and JavaScript is for behavior only.
- Never put component code in `app.js` or `main.js`. Put it in its own component folder and import it.

## Before creating or editing files

- Check the existing structure first and follow it.
- Do not create new top-level folders without asking me.
- Keep files small and focused on one job. If a file is doing two jobs, split it.
- Use clear, consistent names. Component folders and files use PascalCase for React, and lowercase for everything else.
