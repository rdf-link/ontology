# RDF Link

RDF Link is a family of multilingual ontologies, each in its own namespace under `https://ns.rdf.link/`, following the principles below.

## Ontologies

| File | IRI | Purpose | Documentation |
|---|---|---|---|
| [`ontology.ttl`](ontology.ttl) | `https://ns.rdf.link/` | Root ontology. Imports a version of each RDF Link vocabulary. | [ontology.rdf.link/](https://ontology.rdf.link/) |
| [`ontology/ontology.ttl`](ontology/ontology.ttl) | `https://ns.rdf.link/ontology/` | Terms for describing ontologies: title, creator, version, licence, languages. | [ontology.rdf.link/ontology/](https://ontology.rdf.link/ontology/) |


## Principles

1. **Multilingual.** Every term is labelled and described in English, French, Spanish and Brazilian Portuguese.
2. **RDF Link terms first.** Use standard terms directly only where RDF Link has no equivalent, or where tools require them.
3. **RDFS inference.** Each RDF Link term specialises a standard term, so stores with RDFS inference also see the Dublin Core, OWL, VANN and FOAF triples.
4. **Only true inferences.** Domains and ranges never let inference derive a false triple.


## File layout

One Turtle file per ontology. It starts with an SPDX header:

```turtle
# SPDX-License-Identifier: CC-BY-4.0
# SPDX-FileCopyrightText: <year> <creator>
```

Then come these sections in order, separated by two blank lines. Leave out empty sections.

1. `## Namespaces`: SPARQL-style `prefix` declarations, alphabetical, IRIs aligned.
2. `## Ontology`: the header.
3. `## Classes`: alphabetical.
4. `## Properties`: alphabetical.

The namespace is `https://ns.rdf.link/<name>/`, bound to `:`. The root `ontology.ttl` is the exception: it defines no terms, so it binds `:` to `https://ns.rdf.link/ontology/`, whose terms describe its header.


## Ontology definition

Model the header on [`ontology/ontology.ttl`](ontology/ontology.ttl).

**Write these standard terms literally.** Tools read them directly, not through inference:

- `a owl:Ontology`, `owl:versionIRI` and `owl:imports`.
- `rdfs:label`, `rdfs:comment`, `rdfs:isDefinedBy` and `rdfs:seeAlso`. These also describe classes and properties, so they can't take an RDF Link domain (see [Domains](#domains)).

**Values:**

- **Creator:** a blank node with `creatorName`, not a string.
- **Languages:** IRIs from the [EU Publications Office language list](http://publications.europa.eu/resource/authority/language), declared on every ontology. Annotations don't carry over through imports.
- **Licence:** CC BY 4.0.
- **See also:** `https://ontology.rdf.link/<name>/`.


## Versioning

- Semantic versions: `versionInfo "1.0.0"`.
- The ontology IRI `https://ns.rdf.link/<name>/` is the latest version. The version IRI `https://version.rdf.link/<name>/<version>` (no trailing slash) is a frozen snapshot. The root ontology's is `https://version.rdf.link/<version>`.
- `issued` is the first release date. `modified` is the current version's date.
- From the second release, add `priorVersion` and either `backwardCompatibleWith` or `incompatibleWith`. All three take version IRIs, for example `<https://version.rdf.link/ontology/1.0.0>`, never ontology IRIs.

### Imports

Every `owl:imports` takes a version IRI, never an ontology IRI. A version then always pulls in the same ontologies, and an import closure never holds two versions of the same ontology, which OWL forbids.

Releasing an ontology therefore means releasing every ontology that imports it, up to the root. Each importer takes the largest bump among its changed imports: a patch release of an import gives a patch release, a breaking release gives a major one.

### Version snapshots

A version of an ontology is a named graph: its name is the version IRI, and it contains the ontology as released at that version. Each version is stored as a TriG file that mirrors its version IRI:

| Source | Version IRI | Snapshot |
|---|---|---|
| `<path>/ontology.ttl` | `https://version.rdf.link/<path>/<version>` | `.version/<path>/<version>.trig` |
| `ontology.ttl` | `https://version.rdf.link/1.0.0` | [`.version/1.0.0.trig`](.version/1.0.0.trig) |
| `ontology/ontology.ttl` | `https://version.rdf.link/ontology/1.0.0` | [`.version/ontology/1.0.0.trig`](.version/ontology/1.0.0.trig) |

A snapshot keeps the source's SPDX header and `## Namespaces` section, then a `## Graph` section holding the rest of the file, indented by four spaces, inside the named graph:

```trig
## Graph
<https://version.rdf.link/ontology/1.0.0> {
    ## Ontology
    <https://ns.rdf.link/ontology/>
        a owl:Ontology ;
        ...
    .
}
```

Never edit or delete a released snapshot. Every source always matches the snapshot of its current version, so any edit to a source is a new release:

1. Bump `versionInfo`, `owl:versionIRI` and `modified` in the source file, and add `priorVersion` and a compatibility link.
2. Release every importer in turn (see [Imports](#imports)).
3. Add each new snapshot alongside the earlier ones.
4. Run the [automated checks](#automated-checks).


## Defining terms

Order the statements as: type, superclass or superproperty, domain, range, `rdfs:isDefinedBy`, `rdfs:label`, `rdfs:comment`.

```turtle
:issued
    a owl:AnnotationProperty ;
    rdfs:subPropertyOf dc:issued ;
    rdfs:domain :Ontology ;
    rdfs:range xsd:date ;
    rdfs:isDefinedBy <https://ns.rdf.link/ontology/> ;
    rdfs:label "issued"@en, "date de publication"@fr, "fecha de publicación"@es, "data de publicação"@pt ;
    rdfs:comment "The date an ontology was formally issued."@en, "La date à laquelle une ontologie a été officiellement publiée."@fr, "La fecha en que una ontología se publicó oficialmente."@es, "A data em que uma ontologia foi publicada oficialmente."@pt ;
.
```

### Naming

- Classes use `PascalCase`. Properties use `camelCase` and are named for their class, for example `creatorName`, not `name`.
- Labels are plain words: "Ontology creator" for a class, "preferred namespace URI" for a property.
- Comments are one sentence about the domain, for example "The title of an ontology.", not "of something".
- Translations should read naturally rather than word for word.

### Property types

A property that specialises an annotation property is an `owl:AnnotationProperty`. Dublin Core terms don't specialise `rdfs:label`; add it as a second superproperty where labels are wanted, for example `rdfs:subPropertyOf dc:title, rdfs:label`.

### Domains

Under RDFS inference, a domain classifies everything that uses the property.

- Set a domain only when every use implies the type. `title` has the domain `Ontology`, so anything with a title is an ontology.
- Never set a domain on a property that also describes terms, such as labels and comments.
- Subproperties inherit domains. `creatorName` specialises `foaf:name`, not `title`.

### Ranges

Every property has a range.

| Value | Range |
|---|---|
| Text | `rdf:langString`, always language-tagged |
| Names, identifiers, versions | `xsd:string` |
| Dates | `xsd:date` |
| URI literals | `xsd:anyURI` |
| Resources | The target class. Use an IRI or blank node, never a literal. |


## Checking a file

Parse it with [N3.js](https://github.com/rdfjs/N3.js) (`npm install n3`):

```sh
node -e 'const {Parser}=require("n3");console.log(new Parser().parse(require("fs").readFileSync(process.argv[1],"utf8")).length,"triples OK")' ontology/ontology.ttl
```

Then check that:

- the header matches [`ontology/ontology.ttl`](ontology/ontology.ttl);
- all text is in all four languages;
- every property has a range, and no domain misclassifies;
- the root `ontology.ttl` imports the current version IRI of every vocabulary.

### Automated checks

[`check.js`](.github/workflows/check.js) runs in CI on every push and pull request ([`.github/workflows/check.yml`](.github/workflows/check.yml)). To run it locally:

```sh
npm install --no-save n3
node .github/workflows/check.js
```

It checks that:

1. **Every `.ttl` and `.trig` file parses.**
2. **Every source matches its current version.** For `ontology.ttl` and every `<name>/ontology.ttl`:
   - every `owl:imports` is a version IRI that has a snapshot;
   - the version IRI matches the file's path and `versionInfo`;
   - the snapshot exists, holds a single graph named by the version IRI, and that graph holds exactly the source's triples.
3. **Released versions are never edited.** No file in `.version/` has been modified, deleted or renamed in any commit, or in the working tree. This reads the full git history, so CI checks out with `fetch-depth: 0`.

It prints any differences and exits with status 1 if a check fails.


## Documentation

The repository documents itself. GitHub Pages publishes it to `https://ontology.rdf.link/`, rendering each folder's `README.md` as that folder's page:

| Source | Published at |
|---|---|
| `README.md` | `https://ontology.rdf.link/` |
| `<name>/README.md` | `https://ontology.rdf.link/<name>/` |
| `<name>/ontology.ttl` | `https://ontology.rdf.link/<name>/ontology.ttl` |

Each ontology's `rdfs:seeAlso` points to its published page, so the data links to its own documentation.

To add an ontology, create `<name>/ontology.ttl` and `<name>/README.md`, and add a row to [Ontologies](#ontologies).

For this to keep working:

- Keep Jekyll on. Don't add `.nojekyll`, `index.html` or `index.md`, which would replace the `README.md` pages.
- Keep [`CNAME`](CNAME) set to `ontology.rdf.link`.
- Link between pages with relative links to `.md` files. GitHub Pages rewrites them to the published pages.

GitHub Pages only serves static files: it can't do content negotiation. Dereferencing the `https://ns.rdf.link/` and `https://version.rdf.link/` IRIs is handled separately. Jekyll also skips folders starting with a dot, so `.version/` is not published to `ontology.rdf.link`.

### Serving version IRIs

`https://version.rdf.link/<path>/<version>` is served from `.version/<path>/<version>.trig`:

- **By default, and for `text/turtle`:** the contents of the named graph, as Turtle. OWL has no named graphs: `owl:imports` reads a single graph and expects to find an ontology whose version IRI is the one it fetched. Served as TriG, the data would sit outside the default graph, and imports would find nothing.
- **For `application/trig`:** the snapshot file as it is, with its named graph.


## Licence

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [`LICENSE`](LICENSE).
