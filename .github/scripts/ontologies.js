// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Shared by check.js and release.js. Run both from the repository root.

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { Parser } = require("n3");

const OWL = "http://www.w3.org/2002/07/owl#";
const LINK = "https://ns.rdf.link/ontology/";
const VERSIONINFO = LINK + "versionInfo";
const NS = "https://ns.rdf.link/";

const parsed = {};
const parse = file => parsed[file] ??=
    new Parser({ format: "TriG" }).parse(fs.readFileSync(file, "utf8"));

// The root ontology.trig, then <name>/ontology.trig for every top-level folder.
const sources = () => ["ontology.trig", ...fs.readdirSync(".", { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith(".") && d.name !== "node_modules")
    .map(d => path.join(d.name, "ontology.trig"))
    .filter(f => fs.existsSync(f))];

// Every versioned file: each ontology, then its shapes.trig and example.trig if
// it has them. `kind` is "ontology", "shapes" or "example"; `ontology` is the
// ontology.trig whose version the file shares.
const versioned = () => sources().flatMap(ontology => [
    { source: ontology, kind: "ontology", ontology },
    ...(path.dirname(ontology) === "." ? [] : ["shapes", "example"]
        .map(kind => ({ source: path.join(path.dirname(ontology), kind + ".trig"), kind, ontology }))
        .filter(f => fs.existsSync(f.source))),
]);

const value = (quads, predicate) => quads.find(q => q.predicate.value === predicate)?.object.value;

// The version IRI, and graph name, of version <version> of a file:
// - <path>/ontology.trig: https://ns.rdf.link/<path>/<version>, or https://ns.rdf.link/<version> for the root;
// - <path>/<kind>.trig:   https://ns.rdf.link/<path>/<kind>/<version>, for shapes and example data.
const versionIRIFor = (source, version) => {
    const dir = path.dirname(source), kind = path.basename(source, ".trig");
    return NS + (dir === "." ? "" : dir.split(path.sep).join("/") + "/")
        + (kind === "ontology" ? "" : kind + "/") + version;
};

// .version/<path>/<version>.trig
const snapshotOf = versionIRI => path.join(".version", versionIRI.slice(NS.length) + ".trig");

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const compare = (a, b) => {
    const x = a.split(".").map(Number), y = b.split(".").map(Number);
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

// The latest released version of a file before <version>, from its snapshots, or undefined.
const priorOf = (source, version) => {
    const dir = path.dirname(snapshotOf(versionIRIFor(source, version)));
    if (!fs.existsSync(dir)) return undefined;
    return fs.readdirSync(dir).filter(f => f.endsWith(".trig")).map(f => f.slice(0, -5))
        .filter(v => SEMVER.test(v) && compare(v, version) < 0).sort(compare).pop();
};

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

module.exports = {
    OWL, LINK, VERSIONINFO, NS, parse, sources, versioned, value, versionIRIFor, snapshotOf,
    SEMVER, compare, priorOf, git,
};
