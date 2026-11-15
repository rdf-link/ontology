// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Repository check, run in CI on every push and pull request, and before
// every release:
// 1. Every RDF file is TriG and parses.
// 2. Every ontology source is a single named graph, named by its version IRI:
//    - its version IRI matches its path and versionInfo;
//    - its owl:imports are all version IRIs, either released or current;
//    - if its version is already released, it matches that snapshot.
// 3. Every release tag's snapshots are unchanged in the working tree.
//    Needs the full git history and tags.
//
// Usage, from the repository root: node .github/scripts/check.js

const fs = require("fs");
const path = require("path");
const { OWL, VERSIONINFO, NS, parse, sources, value, versionIRIFor, snapshotOf, git } = require("./ontologies");

let failures = 0;
const fail = (file, message) => { failures++; console.error(`FAIL ${file}: ${message}`); };
const ok = message => console.log(`OK   ${message}`);


// 1. Every RDF file is TriG and parses.

console.log("## Parse");

// Every RDF file in the repository, skipping .git and node_modules.
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
    const file = path.join(dir, d.name);
    if (d.isDirectory()) return d.name === ".git" || d.name === "node_modules" ? [] : walk(file);
    return [".trig", ".ttl", ".nt", ".nq", ".n3", ".rdf", ".jsonld"].includes(path.extname(d.name))
        ? [path.relative(".", file)] : [];
});

for (const file of walk(".").sort()) {
    if (path.extname(file) !== ".trig") { fail(file, "not TriG: every RDF file is a .trig file"); continue; }
    try { ok(`${file} (${parse(file).length} quads)`); }
    catch (e) { fail(file, e.message); }
}


// 2. Every source is a single named graph, named by its current version IRI.

console.log("\n## Sources");

// Names blank nodes by their outgoing triples, so the same data parsed from
// two files compares equal. Enough for the non-nested blank nodes used here.
const statements = quads => {
    const term = t => t.termType === "Literal"
        ? JSON.stringify(t.value) + (t.language ? "@" + t.language : "^^" + t.datatype.value)
        : t.termType === "BlankNode" ? "_:" + t.value
        : t.termType === "DefaultGraph" ? "(default)" : "<" + t.value + ">";
    const label = {};
    for (const q of quads) if (q.subject.termType === "BlankNode")
        (label[q.subject.value] ??= []).push(q.predicate.value + " " + term(q.object));
    const name = t => t.termType === "BlankNode" ? "_:[" + (label[t.value] ?? []).sort().join(";") + "]" : term(t);
    return new Set(quads.map(q => [name(q.subject), term(q.predicate), name(q.object), term(q.graph)].join(" ")));
};

const current = {}; // source -> { quads, versionIRI }
for (const source of sources()) {
    let quads;
    try { quads = parse(source); } catch { continue; } // Reported above.
    const versionIRI = value(quads, OWL + "versionIRI");
    const expected = versionIRIFor(source, value(quads, VERSIONINFO));
    if (versionIRI !== expected) { fail(source, `version IRI is ${versionIRI}, expected ${expected}`); continue; }
    const graphs = new Set(quads.map(q => q.graph.value));
    if (graphs.size !== 1 || !graphs.has(versionIRI)) {
        fail(source, `graphs are ${[...graphs].map(g => g || "(default)").join(", ")}, expected only ${versionIRI}`);
        continue;
    }
    current[source] = { quads, versionIRI };
}
const currentIRIs = new Set(Object.values(current).map(c => c.versionIRI));

for (const [source, { quads, versionIRI }] of Object.entries(current)) {
    let bad = false;
    for (const q of quads.filter(q => q.predicate.value === OWL + "imports")) {
        const iri = q.object.value;
        if (!iri.startsWith(NS)) { bad = true; fail(source, `imports ${iri}, not an RDF Link version IRI`); }
        else if (!currentIRIs.has(iri) && !fs.existsSync(snapshotOf(iri))) {
            bad = true; fail(source, `imports ${iri}, which is neither released nor current`);
        }
    }

    const snapshot = snapshotOf(versionIRI);
    if (!fs.existsSync(snapshot)) { if (!bad) ok(`${source} is ${versionIRI}, not yet released`); continue; }

    let snapshotQuads;
    try { snapshotQuads = parse(snapshot); } catch { continue; } // Reported above.
    const a = statements(quads), b = statements(snapshotQuads);
    const missing = [...a].filter(s => !b.has(s)), extra = [...b].filter(s => !a.has(s));
    for (const s of missing) fail(snapshot, `missing ${s}`);
    for (const s of extra) fail(snapshot, `extra ${s}`);
    if (missing.length || extra.length)
        console.error(`     ${source} differs from released ${snapshot}: bump its version.`);
    else if (!bad) ok(`${source} = released ${snapshot} (${a.size} quads)`);
}


// 3. Every release tag's snapshots are unchanged.

console.log("\n## Releases");

if (git("rev-parse", "--is-shallow-repository").trim() === "true")
    fail(".version", "shallow clone: fetch the full history and tags to check releases");

const tags = git("tag", "--list").split("\n").filter(Boolean);
for (const tag of tags) {
    const root = path.join(".version", tag + ".trig");
    try { git("cat-file", "-e", `${tag}:${root}`); }
    catch { fail(tag, `tag has no root snapshot ${root}`); continue; }

    // Renames count as a deletion plus an addition.
    const changed = git("diff", tag, "--no-renames", "--diff-filter=MDT", "--name-only", "--", ".version")
        .split("\n").filter(Boolean);
    for (const file of changed) fail(file, `released in ${tag}, since modified or deleted`);
    if (!changed.length) ok(`${tag} unchanged`);
}
if (!tags.length) ok("no releases yet");

process.exit(failures ? 1 : 0);
