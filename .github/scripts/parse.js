// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Checks that every tracked RDF file parses.
//
// Usage, from the repository root: node .github/scripts/parse.js

const fs = require("fs");
const { execFileSync } = require("child_process");
const { Parser } = require("n3");

const formats = { ".ttl": "Turtle", ".trig": "TriG", ".nt": "N-Triples", ".nq": "N-Quads", ".n3": "N3" };
const extension = file => file.slice(file.lastIndexOf("."));

const files = execFileSync("git", ["ls-files"], { encoding: "utf8" })
    .split("\n")
    .filter(file => extension(file) in formats);

let failures = 0;
for (const file of files) {
    try {
        new Parser({ format: formats[extension(file)] }).parse(fs.readFileSync(file, "utf8"));
        console.log(`PARSER SUCCEEDED: ${file}`);
    } catch (error) {
        failures++;
        console.error(`PARSER FAILED: ${file} - ${error.message}`);
    }
}

if (failures) process.exit(1);
