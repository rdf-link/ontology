// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Repository check, run in CI on every push and pull request:
// 1. Every .ttl and .trig file parses.
// 2. Every ontology source matches the snapshot of its current version:
//    - its owl:imports are all version IRIs with a snapshot in .version/;
//    - its version IRI matches its path and versionInfo;
//    - its snapshot .version/<path>/<version>.trig exists and its graph,
//      named by the version IRI, holds exactly the source's triples.
// 3. No snapshot in .version/ has ever been modified or deleted, in any
//    commit or in the working tree. Needs the full git history.
//
// Usage, from the repository root: node .github/workflows/check.js

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { Parser } = require("n3");

const OWL = "http://www.w3.org/2002/07/owl#";
const VERSIONINFO = "https://ns.rdf.link/ontology/versionInfo";
const VERSION_BASE = "https://version.rdf.link/";
const FORMATS = { ".ttl": "Turtle", ".trig": "TriG" };

let failures = 0;
const fail = (file, message) => { failures++; console.error(`FAIL ${file}: ${message}`); };
const ok = message => console.log(`OK   ${message}`);

// Every RDF file in the repository, skipping .git and node_modules.
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
    const file = path.join(dir, d.name);
    if (d.isDirectory()) return d.name === ".git" || d.name === "node_modules" ? [] : walk(file);
    return FORMATS[path.extname(d.name)] ? [path.relative(".", file)] : [];
});

const parsed = {};
const parse = file => parsed[file] ??=
    new Parser({ format: FORMATS[path.extname(file)] }).parse(fs.readFileSync(file, "utf8"));


// 1. Every RDF file parses.

console.log("## Parse");
for (const file of walk(".").sort()) {
    try { ok(`${file} (${parse(file).length} triples)`); }
    catch (e) { fail(file, e.message); }
}


// 2. Every source matches the snapshot of its current version.

console.log("\n## Current versions");

// Names blank nodes by their outgoing triples, so the same data parsed from
// two files compares equal. Enough for the non-nested blank nodes used here.
const triples = quads => {
    const term = t => t.termType === "Literal"
        ? JSON.stringify(t.value) + (t.language ? "@" + t.language : "^^" + t.datatype.value)
        : t.termType === "BlankNode" ? "_:" + t.value : "<" + t.value + ">";
    const label = {};
    for (const q of quads) if (q.subject.termType === "BlankNode")
        (label[q.subject.value] ??= []).push(q.predicate.value + " " + term(q.object));
    const name = t => t.termType === "BlankNode" ? "_:[" + (label[t.value] ?? []).sort().join(";") + "]" : term(t);
    return new Set(quads.map(q => [name(q.subject), term(q.predicate), name(q.object)].join(" ")));
};

const snapshotOf = iri => path.join(".version", iri.slice(VERSION_BASE.length) + ".trig");

const sources = ["ontology.ttl", ...fs.readdirSync(".", { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith(".") && d.name !== "node_modules")
    .map(d => path.join(d.name, "ontology.ttl"))
    .filter(f => fs.existsSync(f))];

for (const source of sources) {
    let quads;
    try { quads = parse(source); } catch { continue; } // Reported above.
    const value = p => quads.find(q => q.predicate.value === p)?.object.value;

    for (const q of quads.filter(q => q.predicate.value === OWL + "imports")) {
        const iri = q.object.value;
        if (!iri.startsWith(VERSION_BASE)) fail(source, `imports ${iri}, not a version IRI`);
        else if (!fs.existsSync(snapshotOf(iri))) fail(source, `imports ${iri}, which has no snapshot`);
    }

    const versionIRI = value(OWL + "versionIRI");
    const version = value(VERSIONINFO);
    const dir = path.dirname(source);
    const expected = VERSION_BASE + (dir === "." ? "" : dir.split(path.sep).join("/") + "/") + version;
    if (versionIRI !== expected) { fail(source, `version IRI is ${versionIRI}, expected ${expected}`); continue; }

    const snapshot = snapshotOf(versionIRI);
    if (!fs.existsSync(snapshot)) { fail(source, `no snapshot ${snapshot} for version ${version}`); continue; }

    let snapshotQuads;
    try { snapshotQuads = parse(snapshot); } catch { continue; } // Reported above.
    const graphs = new Set(snapshotQuads.map(q => q.graph.value));
    if (graphs.size !== 1 || !graphs.has(versionIRI))
        fail(snapshot, `graphs are ${[...graphs].map(g => g || "(default)").join(", ")}, expected only ${versionIRI}`);

    const a = triples(quads), b = triples(snapshotQuads);
    const missing = [...a].filter(t => !b.has(t)), extra = [...b].filter(t => !a.has(t));
    for (const t of missing) fail(snapshot, `missing ${t}`);
    for (const t of extra) fail(snapshot, `extra ${t}`);
    if (missing.length || extra.length)
        console.error(`     ${source} differs from ${snapshot}: to change ${source}, release a new version.`);
    else ok(`${source} = ${snapshot} (${a.size} triples)`);
}


// 3. No snapshot has ever been modified or deleted.

console.log("\n## Released versions");
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

if (git("rev-parse", "--is-shallow-repository").trim() === "true")
    fail(".version", "shallow clone: fetch the full history to check snapshots were never edited");

// Renames count as a deletion plus an addition.
const changes = [
    ...git("log", "--no-renames", "--diff-filter=MDT", "--name-status", "--format=@%h", "--", ".version")
        .split("\n").reduce((acc, line) => {
            if (line.startsWith("@")) acc.commit = line.slice(1);
            else if (line) acc.list.push(`${line.split("\t")[1]} in commit ${acc.commit}`);
            return acc;
        }, { commit: null, list: [] }).list,
    ...git("diff", "HEAD", "--no-renames", "--diff-filter=MDT", "--name-only", "--", ".version")
        .split("\n").filter(Boolean).map(file => `${file} in the working tree`),
];
for (const change of changes) fail(".version", `released snapshot edited or deleted: ${change}`);
if (!changes.length) ok("no released snapshot was ever edited or deleted");

process.exit(failures ? 1 : 0);
