# Security Policy

## Supported versions

ImWeb is one continuously released application. Only the latest release, which
is also what runs at [imweb.image-ine.org](https://imweb.image-ine.org), gets
security fixes.

## Reporting a vulnerability

Please do not open a public issue for a security problem.

Report it privately through GitHub:
**[Report a vulnerability](https://github.com/imweb-project/ImWeb/security/advisories/new)**

Say what you found, how to reproduce it, and which browser you used. You can
expect a first answer within a week.

## What is worth reporting

ImWeb has no backend. It runs in the browser, and projects, presets and API
keys are kept in the browser's own storage on your machine. The things that
matter most are therefore:

- anything that could leak an AI provider API key out of the browser;
- a project, bank or state file (`.imweb`, `.imbank`, `.imstate`) that runs
  code or reads data it should not when it is opened;
- a problem in the OSC relay or the ImWeb Remote connection that lets someone
  on the network do more than control the instrument.
