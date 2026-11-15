// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Shared by check.js and release.js. Run both from the repository root.

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { Parser } = require("n3");

const OWL = "http://www.w3.org/2002/07/owl#";
const VERSIONINFO = "https://ns.rdf.link/ontology/versionInfo";
const NS = "https://ns.rdf.link/";

const parsed = {};
const parse = file => parsed[file] ??=
    new Parser({ format: "TriG" }).parse(fs.readFileSync(file, "utf8"));

// The root ontology.trig, then <name>/ontology.trig for every top-level folder.
const sources = () => ["ontology.trig", ...fs.readdirSync(".", { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith(".") && d.name !== "node_modules")
    .map(d => path.join(d.name, "ontology.trig"))
    .filter(f => fs.existsSync(f))];

const value = (quads, predicate) => quads.find(q => q.predicate.value === predicate)?.object.value;

// https://ns.rdf.link/<path>/<version>, or https://ns.rdf.link/<version> for the root.
const versionIRIFor = (source, version) => {
    const dir = path.dirname(source);
    return NS + (dir === "." ? "" : dir.split(path.sep).join("/") + "/") + version;
};

// .version/<path>/<version>.trig
const snapshotOf = versionIRI => path.join(".version", versionIRI.slice(NS.length) + ".trig");

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

module.exports = { OWL, VERSIONINFO, NS, parse, sources, value, versionIRIFor, snapshotOf, git };
