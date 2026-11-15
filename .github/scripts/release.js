// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Prepares a release, run by the Release workflow:
// 1. The release version is the root ontology's versionInfo. Its tag must not exist yet.
// 2. Every source whose current version has no snapshot yet is copied to
//    .version/<path>/<version>.trig. Sources already released are left alone:
//    check.js then makes sure they still match their snapshot.
// Writes the version to $GITHUB_OUTPUT as `version`.
//
// Usage, from the repository root: node .github/scripts/release.js

const fs = require("fs");
const path = require("path");
const { OWL, VERSIONINFO, parse, sources, value, snapshotOf, git } = require("./ontologies");

const version = value(parse("ontology.trig"), VERSIONINFO);
if (!/^\d+\.\d+\.\d+$/.test(version ?? "")) {
    console.error(`FAIL ontology.trig: versionInfo ${version} is not a semantic version`);
    process.exit(1);
}
if (git("tag", "--list", version).trim()) {
    console.error(`FAIL ${version} is already released: bump the root ontology's version.`);
    process.exit(1);
}

for (const source of sources()) {
    const snapshot = snapshotOf(value(parse(source), OWL + "versionIRI"));
    if (fs.existsSync(snapshot)) { console.log(`     ${source}: ${snapshot} already released`); continue; }
    fs.mkdirSync(path.dirname(snapshot), { recursive: true });
    fs.copyFileSync(source, snapshot);
    console.log(`NEW  ${source} -> ${snapshot}`);
}

if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\n`);
console.log(`Release ${version}`);
