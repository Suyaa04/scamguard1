#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const tasks = {
  'create-docs': {
    desc: 'Create documentation template at docs/AGENT_DOCS.md',
    run: () => {
      const docsDir = path.join(process.cwd(), 'docs');
      if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir);
      const file = path.join(docsDir, 'AGENT_DOCS.md');
      if (fs.existsSync(file)) {
        console.log('Docs already exist at', file);
        return;
      }
      const content = `# Project Documentation

This file was created by the project agent.

## Overview

- Goals:
- Capabilities:

## How the agent helps

- Generate docs and templates
- Scaffold features and tests
- Suggest changes and write examples
`;
      fs.writeFileSync(file, content, 'utf8');
      console.log('Created', file);
    }
  },
  'init': {
    desc: 'Create agent/agent-config.json with default settings',
    run: () => {
      const cfg = {
        name: "project-agent",
        version: "0.1.0",
        tasks: ["create-docs","init"],
        author: ""
      };
      const dir = path.join(process.cwd(), 'agent');
      if (!fs.existsSync(dir)) fs.mkdirSync(dir);
      const file = path.join(dir, 'agent-config.json');
      if (fs.existsSync(file)) {
        console.log('Config exists at', file);
        return;
      }
      fs.writeFileSync(file, JSON.stringify(cfg, null, 2), 'utf8');
      console.log('Created', file);
    }
  }
  ,
  'scaffold-js': {
    desc: 'Scaffold a JavaScript feature in src/<name>.js and a test in tests/<name>.test.js',
    run: (name) => {
      if (!name) {
        console.log('Usage: node agent/agent.js run scaffold-js <name>');
        return;
      }
      const srcDir = path.join(process.cwd(), 'src');
      if (!fs.existsSync(srcDir)) fs.mkdirSync(srcDir);
      const file = path.join(srcDir, `${name}.js`);
      if (fs.existsSync(file)) {
        console.log('Feature already exists at', file);
      } else {
        const tmpl = `// ${name}.js - scaffolded by agent

function ${name}() {
  // TODO: implement feature
}

module.exports = ${name};
`;
        fs.writeFileSync(file, tmpl, 'utf8');
        console.log('Created', file);
      }

      const testsDir = path.join(process.cwd(), 'tests');
      if (!fs.existsSync(testsDir)) fs.mkdirSync(testsDir);
      const testFile = path.join(testsDir, `${name}.test.js`);
      if (!fs.existsSync(testFile)) {
        const testTmpl = `const ${name} = require('../src/${name}');

test('${name} is a function', () => {
  expect(typeof ${name}).toBe('function');
});
`;
        fs.writeFileSync(testFile, testTmpl, 'utf8');
        console.log('Created', testFile);
      }
    }
  }
};

function printHelp(){
  console.log('Usage: node agent/agent.js <command>');
  console.log('');
  console.log('Commands:');
  console.log('  list        List available tasks');
  console.log('  run <task>  Run a task');
  console.log('  help        Show this help');
}

const args = process.argv.slice(2);
const cmd = args[0];
const taskName = args[1];
const taskArgs = args.slice(2);

if (!cmd || cmd === 'help') {
  printHelp();
  process.exit(0);
}

if (cmd === 'list') {
  console.log('Available tasks:');
  for (const k of Object.keys(tasks)) {
    console.log(' -', k, ':', tasks[k].desc);
  }
  process.exit(0);
}

if (cmd === 'run') {
  if (!taskName) { console.error('Missing task name'); process.exit(1); }
  const t = tasks[taskName];
  if (!t) { console.error('Unknown task', taskName); process.exit(1); }
  if (typeof t.run === 'function') {
    t.run(...taskArgs);
  }
  process.exit(0);
}

console.error('Unknown command', cmd);
printHelp();
process.exit(1);
