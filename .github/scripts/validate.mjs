// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Runs the SHACL test manifests: the graphs that RDF Link ontologies link with ontology:testManifest.
//
// The manifests use the validation ontology, whose terms are subproperties of the SHACL test
// suite vocabulary. Their superproperties are added to the manifests, so that @rdf-link/object
// can read them as SHACL test suite manifests.
//
// For each test, validates its data graph against its shapes graph, then checks the report
// against the expected one: the same sh:conforms, and the same number of results, each
// matching one expected sh:result on the properties it states. A blank node in an expected
// result matches any blank node.
//
// Usage, from the repository root: node .github/scripts/validate.mjs

import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { DataFactory, Parser, Store } from "n3";
import { ManifestDataset, ValidationReport } from "@rdf-link/object/manifest";
import { RDF, SH } from "@rdf-link/object/vocabulary";
import Validator from "shacl-engine/Validator.js";
import { validations } from "shacl-engine/sparql.js";

// shacl-engine builds its report with the factory, which must also create datasets
const factory = { ...DataFactory, dataset: quads => new Store(quads) };

const subPropertyOf = "http://www.w3.org/2000/01/rdf-schema#subPropertyOf";
const testManifest = "https://ns.rdf.link/ontology/testManifest";

const formats = { ".ttl": "Turtle", ".trig": "TriG", ".nt": "N-Triples", ".nq": "N-Quads", ".n3": "N3" };
const extension = file => file.slice(file.lastIndexOf("."));
const triple = quad => DataFactory.quad(quad.subject, quad.predicate, quad.object);

const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" })
    .split("\n")
    .filter(file => extension(file) in formats && existsSync(file));

// Named graphs by IRI, each as a dataset of triples; the manifest graphs; and the superproperties of each property
const graphs = new Map();
const manifestGraphs = new Set();
const superProperties = new Map();
for (const file of files) {
    const quads = new Parser({ format: formats[extension(file)] }).parse(readFileSync(file, "utf8"));
    for (const quad of quads) {
        if (quad.graph.termType === "NamedNode") {
            if (!graphs.has(quad.graph.value)) graphs.set(quad.graph.value, new Store());
            graphs.get(quad.graph.value).add(triple(quad));
        }
        if (quad.predicate.value === subPropertyOf && quad.object.termType === "NamedNode") {
            if (!superProperties.has(quad.subject.value)) superProperties.set(quad.subject.value, new Set());
            superProperties.get(quad.subject.value).add(quad.object.value);
        }
        if (quad.predicate.value === testManifest && quad.graph.value.startsWith("https://ns.rdf.link/")) {
            manifestGraphs.add(quad.object.value);
        }
    }
}

let missing = 0;
const manifests = new Store();
for (const graph of manifestGraphs) {
    if (graphs.has(graph)) {
        manifests.addQuads([...graphs.get(graph)]);
    } else {
        missing++;
        console.error(`MANIFEST NOT FOUND: <${graph}>`);
    }
}

// Adds the superproperties of the manifests' properties, transitively
const ancestors = (property, seen = new Set()) => {
    for (const parent of superProperties.get(property) ?? []) {
        if (!seen.has(parent)) ancestors(parent, seen.add(parent));
    }
    return seen;
};
for (const quad of [...manifests]) {
    for (const property of ancestors(quad.predicate.value)) {
        manifests.add(DataFactory.quad(quad.subject, DataFactory.namedNode(property), quad.object));
    }
}

const show = value => {
    if (value === undefined) return "nothing";
    if (typeof value === "string") return `<${value}>`;
    if (value.termType === "BlankNode") return "a blank node";
    if (value.termType === "Literal") return JSON.stringify(value.value);
    return `<${value.value}>`;
};

// The properties of a validation result compared with the expected ones, as @rdf-link/object names them
const properties = ["focusNode", "resultPath", "resultValue", "resultSeverity", "sourceConstraintComponent", "sourceShape"];

// A result as an object of the compared properties it has
const read = result => Object.fromEntries(properties
    .map(property => {
        try {
            return [property, result[property]];
        } catch {
            return [property, undefined];
        }
    })
    .filter(([, value]) => value !== undefined));

const describe = result => Object.entries(result).map(([property, value]) => `${property} ${show(value)}`).join(", ");

const same = (expected, actual) => {
    if (typeof expected === "string") return expected === actual;
    if (expected.termType === "BlankNode") return actual?.termType === "BlankNode";
    return expected.equals(actual);
};

const matches = (expected, actual) => Object.entries(expected).every(([property, value]) => same(value, actual[property]));

// Pairs every expected result with a different actual result
const pair = (expected, actual) => {
    if (expected.length === 0) return true;
    const [first, ...rest] = expected;
    return actual.some((candidate, index) =>
        matches(first, candidate) && pair(rest, actual.filter((_, other) => other !== index)));
};

const entries = manifest => [...manifest.entries ?? [], ...manifest.includes.flatMap(entries)];
const tests = [...new ManifestDataset(manifests, DataFactory).manifests].flatMap(entries);

let failures = 0;
for (const test of tests) {
    const label = test.label ?? show(test);
    const problems = [];

    let dataGraph, shapesGraph;
    try {
        ({ dataGraph, shapesGraph } = test.action);
    } catch {
        problems.push("no validation");
    }
    for (const [name, graph] of [["data graph", dataGraph], ["shapes graph", shapesGraph]]) {
        if (problems.length > 0) break;
        if (!graph) problems.push(`no ${name}`);
        else if (!graphs.has(graph)) problems.push(`${name} ${show(graph)} not found`);
    }
    const expectedReport = test.report;
    if (!expectedReport) problems.push("no expected result");

    if (problems.length === 0) {
        const validator = new Validator(graphs.get(shapesGraph), { factory, validations });
        const report = (await validator.validate({ dataset: graphs.get(dataGraph) })).dataset;
        const [{ subject }] = report.match(null, DataFactory.namedNode(RDF.type), DataFactory.namedNode(SH.ValidationReport));
        const actualReport = new ValidationReport(subject, report, DataFactory);

        const actual = [...actualReport.results].map(read);
        const expected = [...expectedReport.results].map(read);

        if (actualReport.conforms !== expectedReport.conforms) {
            problems.push(`expected sh:conforms ${expectedReport.conforms}, got ${actualReport.conforms}`);
        }
        if (actual.length !== expected.length || !pair(expected, actual)) {
            problems.push(`results differ: expected ${expected.length}, got ${actual.length}`);
            for (const result of expected) problems.push(`  expected: ${describe(result)}`);
            for (const result of actual) problems.push(`  got: ${describe(result)}`);
        }
    }

    if (problems.length === 0) {
        console.log(`TEST PASSED: ${label}`);
    } else {
        failures++;
        console.error(`TEST FAILED: ${label}`);
        for (const problem of problems) console.error(`    ${problem}`);
    }
}

console.log(`${tests.length - failures} of ${tests.length} tests passed`);
if (missing || failures || tests.length === 0) process.exit(1);
