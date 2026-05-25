# Project Agent

This small agent helps automate scaffolding tasks for this repository.

How to use

- List tasks: `node agent/agent.js list`
- Initialize agent config: `node agent/agent.js run init`
-- Create docs template: `node agent/agent.js run create-docs`
- Scaffold JavaScript feature: `node agent/agent.js run scaffold-js myFeature`

Extend the `agent/agent.js` file to add more automated tasks (tests, PR drafts, codegen).
