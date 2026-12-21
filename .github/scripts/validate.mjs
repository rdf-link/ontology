// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Runs the test manifests of the RDF Link ontologies, with @rdf-link/shacl-test.
//
// Reads every RDF file in the repository, finds the ontologies in it, and runs the test manifests
// in the named graphs that they link with ontology:testManifest. Other manifests, such as the
// examples of the validation ontology, are not run.
//
// Usage, from the repository root: node .github/scripts/validate.mjs

import { existsSync, readFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DataFactory, Parser, Store } from "n3";
import { OntologyDataset } from "@rdf-link/object/ontology";

// The formats that shacl-test reads
const extensions = [".ttl", ".trig", ".nt", ".nq"];

const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" })
    .split("\n")
    .filter(file => extensions.some(extension => file.endsWith(extension)) && existsSync(file));

// Named graphs by IRI, each as a dataset of triples
const graphs = new Map();
for (const file of files) {
    for (const { subject, predicate, object, graph } of new Parser().parse(readFileSync(file, "utf8"))) {
        if (graph.termType !== "NamedNode") continue;
        if (!graphs.has(graph.value)) graphs.set(graph.value, new Store());
        graphs.get(graph.value).add(DataFactory.quad(subject, predicate, object));
    }
}

// The test manifests of the ontologies, each read from the named graph of its version
const manifests = new Set([...graphs.values()]
    .flatMap(graph => [...new OntologyDataset(graph, DataFactory).ontologies])
    .flatMap(ontology => [...ontology.testManifests]));

if (manifests.size === 0) {
    console.error("No ontology links a test manifest");
    process.exit(1);
}

// The command line of shacl-test, next to the module that the package exports
const cli = fileURLToPath(new URL("cli.js", import.meta.resolve("@rdf-link/shacl-test")));
const { status } = spawnSync(
    process.execPath,
    [cli, ...files, ...[...manifests].flatMap(manifest => ["--manifest", manifest])],
    { stdio: "inherit" },
);
process.exit(status ?? 1);
