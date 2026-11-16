// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Repository check, run in CI on every push and pull request, and before
// every release:
// 1. Every RDF file is TriG and parses.
// 2. Every versioned file is a single named graph, named by its version IRI:
//    - an ontology's version IRI matches its path and versionInfo;
//    - shapes and example data share their ontology's version, and shapes
//      import the ontology at that version;
//    - every owl:imports is a version IRI, either released or current;
//    - after a first release, an ontology or its shapes link to the previous
//      release with priorVersion and backwardCompatibleWith or incompatibleWith;
//    - if its version is already released, it matches that snapshot.
// 3. Every ontology, shapes graph and example conforms to every shapes graph.
// 4. Every release tag's snapshots are unchanged in the working tree.
//    Needs the full git history and tags.
//
// Usage, from the repository root: node .github/scripts/check.js

const fs = require("fs");
const path = require("path");
const rdf = require("@zazuko/env-node").default;
const SHACLValidator = require("rdf-validate-shacl").default;
const { OWL, LINK, VERSIONINFO, NS, parse, versioned, value, versionIRIFor, snapshotOf, priorOf, git } = require("./ontologies");

let failures = 0;
const fail = (file, message) => { failures++; console.error(`FAIL ${file}: ${message}`); };
const ok = message => console.log(`OK   ${message}`);

(async () => {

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


// 2. Every versioned file is a single named graph, named by its current version IRI.

console.log("\n## Versions");

// Names each blank node by its outgoing triples, recursively, so the same data
// parsed from two files compares equal. Turtle and TriG blank nodes, including
// nested ones such as RDF lists, form trees, so the recursion ends.
const statements = quads => {
    const out = {};
    for (const q of quads) if (q.subject.termType === "BlankNode") (out[q.subject.value] ??= []).push(q);
    const names = {};
    const name = t => t.termType === "Literal"
        ? JSON.stringify(t.value) + (t.language ? "@" + t.language : "^^" + t.datatype.value)
        : t.termType === "BlankNode"
            ? names[t.value] ??= "[" + (out[t.value] ?? []).map(q => `<${q.predicate.value}> ${name(q.object)}`).sort().join("; ") + "]"
        : t.termType === "DefaultGraph" ? "(default)" : "<" + t.value + ">";
    return new Set(quads.map(q => [name(q.subject), name(q.predicate), name(q.object), name(q.graph)].join(" ")));
};

const current = []; // { source, kind, ontology, quads, version, graph }
for (const { source, kind, ontology } of versioned()) {
    let quads, version;
    try { quads = parse(source); version = value(parse(ontology), VERSIONINFO); }
    catch { continue; } // Reported above.
    const graph = versionIRIFor(source, version);

    if (kind !== "example") {
        const versionIRI = value(quads, OWL + "versionIRI"), info = value(quads, VERSIONINFO);
        if (versionIRI !== graph || info !== version) {
            fail(source, kind === "ontology"
                ? `version IRI is ${versionIRI}, expected ${graph}`
                : `version is ${info}, ${versionIRI}, expected ${version}, ${graph}, the version of ${ontology}`);
            continue;
        }
    }
    const graphs = new Set(quads.map(q => q.graph.value));
    if (graphs.size !== 1 || !graphs.has(graph)) {
        fail(source, `graphs are ${[...graphs].map(g => g || "(default)").join(", ")}, expected only ${graph}`);
        continue;
    }
    current.push({ source, kind, ontology, quads, version, graph });
}
const currentIRIs = new Set(current.filter(c => c.kind !== "example").map(c => c.graph));

for (const { source, kind, ontology, quads, version, graph } of current) {
    let bad = false;

    if (kind !== "example") {
        for (const q of quads.filter(q => q.predicate.value === OWL + "imports")) {
            const iri = q.object.value;
            if (!iri.startsWith(NS)) { bad = true; fail(source, `imports ${iri}, not an RDF Link version IRI`); }
            else if (!currentIRIs.has(iri) && !fs.existsSync(snapshotOf(iri))) {
                bad = true; fail(source, `imports ${iri}, which is neither released nor current`);
            }
        }

        const prior = priorOf(source, version);
        const links = p => quads.filter(q => q.predicate.value === LINK + p).map(q => q.object.value);
        const want = prior ? [versionIRIFor(source, prior)] : [];
        const got = { priorVersion: links("priorVersion"), compatibility: [...links("backwardCompatibleWith"), ...links("incompatibleWith")] };
        for (const [p, values] of Object.entries(got)) if (values.join() !== want.join()) {
            bad = true;
            fail(source, `${p} is ${values.join(", ") || "missing"}, expected ${want.join() || "none before the first release"}`);
        }
    }

    if (kind === "shapes") {
        const imported = versionIRIFor(ontology, version);
        if (!quads.some(q => q.predicate.value === OWL + "imports" && q.object.value === imported)) {
            bad = true; fail(source, `does not import ${imported}, the ontology at the same version`);
        }
    }

    const snapshot = snapshotOf(graph);
    if (!fs.existsSync(snapshot)) { if (!bad) ok(`${source} is ${graph}, not yet released`); continue; }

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


// 3. Everything conforms to the shapes.

console.log("\n## Shapes");

// The quads of a file, moved to the default graph, as a dataset.
const dataset = quads => rdf.dataset(quads.map(q => rdf.quad(q.subject, q.predicate, q.object)));

const shapes = current.filter(c => c.kind === "shapes");
if (shapes.length) {
    // Imports are not followed: each file is validated on its own.
    const validator = new SHACLValidator(dataset(shapes.flatMap(s => s.quads)),
        { factory: rdf, importGraph: async () => rdf.dataset() });
    for (const { source, quads } of current) {
        const report = await validator.validate(dataset(quads));
        for (const r of report.results)
            fail(source, `${r.focusNode?.value} ${r.path?.value ?? ""} ${r.sourceConstraintComponent.value.split("#")[1]}`);
        if (report.conforms) ok(`${source} conforms to ${shapes.map(s => s.source).join(", ")}`);
    }
} else ok("no shapes");


// 4. Every release tag's snapshots are unchanged.

console.log("\n## Releases");

if (git("rev-parse", "--is-shallow-repository").trim() === "true")
    fail(".version", "shallow clone: fetch the full history and tags to check releases");

const tags = git("tag", "--list").split("\n").filter(Boolean);
for (const tag of tags) {
    const root = path.join(".version", tag + ".trig");
    try { git("cat-file", "-e", `refs/tags/${tag}:${root}`); }
    catch { fail(tag, `tag has no root snapshot ${root}`); continue; }

    // Renames count as a deletion plus an addition.
    const changed = git("diff", `refs/tags/${tag}`, "--no-renames", "--diff-filter=MDT", "--name-only", "--", ".version")
        .split("\n").filter(Boolean);
    for (const file of changed) fail(file, `released in ${tag}, since modified or deleted`);
    if (!changed.length) ok(`${tag} unchanged`);
}
if (!tags.length) ok("no releases yet");

process.exit(failures ? 1 : 0);

})();
