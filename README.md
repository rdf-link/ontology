# RDF Link

RDF Link is a family of multilingual ontologies, each in its own namespace under `https://ns.rdf.link/`, following the principles below.

## Ontologies

| File | IRI | Purpose | Documentation |
|---|---|---|---|
| [`ontology.trig`](ontology.trig) | `https://ns.rdf.link/` | Root ontology. Imports a version of each RDF Link vocabulary. | [ontology.rdf.link/](https://ontology.rdf.link/) |
| [`ontology/ontology.trig`](ontology/ontology.trig) | `https://ns.rdf.link/ontology/` | Terms for describing ontologies: title, creator, version, licence, languages. | [ontology.rdf.link/ontology/](https://ontology.rdf.link/ontology/) |


## Principles

1. **Multilingual.** Every term is labelled and described in English, French, Spanish and Brazilian Portuguese.
2. **RDF Link terms first.** Use standard terms directly only where RDF Link has no equivalent, or where tools require them.
3. **RDFS inference.** Each RDF Link term specialises a standard term, so stores with RDFS inference also see the Dublin Core, OWL, VANN and FOAF triples.
4. **Only true inferences.** Domains and ranges never let inference derive a false triple.


## File layout

Every RDF file is TriG. Each ontology is one file, `<name>/ontology.trig`, holding a single named graph whose name is the ontology's current [version IRI](#versioning). It starts with an SPDX header:

```trig
# SPDX-License-Identifier: CC-BY-4.0
# SPDX-FileCopyrightText: <year> <creator>
```

Then come `## Namespaces`, SPARQL-style `prefix` declarations, alphabetical, IRIs aligned, and `## Graph`, the named graph. Inside the graph, indented by four spaces, come these sections in order. Leave out empty sections. All sections are separated by two blank lines.

1. `## Ontology`: the header.
2. `## Classes`: alphabetical.
3. `## Properties`: alphabetical.

```trig
## Graph
<https://ns.rdf.link/ontology/1.0.0> {
    ## Ontology
    <https://ns.rdf.link/ontology/>
        a owl:Ontology ;
        owl:versionIRI <https://ns.rdf.link/ontology/1.0.0> ;
        ...
    .
}
```

The namespace is `https://ns.rdf.link/<name>/`, bound to `:`. The root `ontology.trig` is the exception: it defines no terms, so it binds `:` to `https://ns.rdf.link/ontology/`, whose terms describe its header. IRIs use slash semantics, never hash: a term's IRI is the namespace followed by its local name, such as `https://ns.rdf.link/ontology/title`, so each term resolves to its own resource.


## Ontology definition

Model the header on [`ontology/ontology.trig`](ontology/ontology.trig).

**Write these standard terms literally.** Tools read them directly, not through inference:

- `a owl:Ontology`, `owl:versionIRI` and `owl:imports`.
- `rdfs:label`, `rdfs:comment`, `rdfs:isDefinedBy` and `rdfs:seeAlso`. These also describe classes and properties, so they can't take an RDF Link domain (see [Domains](#domains)).

**Values:**

- **Creator:** a blank node or IRI with `creatorName`, not a string.
- **Languages:** IRIs from the [EU Publications Office language list](http://publications.europa.eu/resource/authority/language), declared on every ontology. Annotations don't carry over through imports.
- **Licence:** CC BY 4.0.
- **See also:** `https://ontology.rdf.link/<name>/`.


## Versioning

- Semantic versions: `versionInfo "1.0.0"`.
- The ontology IRI `https://ns.rdf.link/<name>/` is the latest version. The version IRI `https://ns.rdf.link/<name>/<version>` (no trailing slash) names one version, and is also the name of the graph that holds it. The root ontology's is `https://ns.rdf.link/<version>`.
- `issued` is the first release date. `modified` is the current version's date.
- From the second release, add `priorVersion` and either `backwardCompatibleWith` or `incompatibleWith`. All three take version IRIs, for example `<https://ns.rdf.link/ontology/1.0.0>`, never ontology IRIs.

### Imports

Every `owl:imports` takes a version IRI, never an ontology IRI. A version then always pulls in the same ontologies, and an import closure never holds two versions of the same ontology, which OWL forbids.

Changing an ontology therefore means changing every ontology that imports it, up to the root. Each importer takes the largest bump among its changed imports: a patch release of an import gives a patch release, a breaking release gives a major one.

### Releases

A release is a version of the root ontology. It is tagged with that version, for example `1.0.0`, and freezes every ontology at its version IRI at that point.

To release:

1. Bump `versionInfo`, `owl:versionIRI`, the graph name and `modified` of every changed ontology, and add `priorVersion` and a compatibility link.
2. Do the same for every importer in turn, up to the root (see [Imports](#imports)). The root changes with every release.
3. Merge to `main` with the [automated checks](#automated-checks) passing.
4. Run the **Release** workflow ([`.github/workflows/release.yml`](.github/workflows/release.yml)) from the Actions tab.

The workflow copies every ontology whose version has no snapshot yet to `.version/`, where the path mirrors the version IRI:

| Version IRI | Snapshot |
|---|---|
| `https://ns.rdf.link/<path>/<version>` | `.version/<path>/<version>.trig` |
| `https://ns.rdf.link/1.0.0` | `.version/1.0.0.trig` |
| `https://ns.rdf.link/ontology/1.0.0` | `.version/ontology/1.0.0.trig` |

Then it commits the snapshots to `main`, tags that commit with the root version and publishes the GitHub release. It refuses a version that is already tagged.

Never write or edit `.version/` by hand. Once a version is released, its source must keep matching its snapshot, so any later edit to an ontology needs a new version.


## Defining terms

Order the statements as: type, superclass or superproperty, domain, range, `rdfs:isDefinedBy`, `rdfs:label`, `rdfs:comment`.

```trig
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
node -e 'const {Parser}=require("n3");console.log(new Parser({format:"TriG"}).parse(require("fs").readFileSync(process.argv[1],"utf8")).length,"quads OK")' ontology/ontology.trig
```

Then check that:

- the header matches [`ontology/ontology.trig`](ontology/ontology.trig);
- all text is in all four languages;
- every property has a range, and no domain misclassifies;
- the root `ontology.trig` imports the current version IRI of every vocabulary.

### Automated checks

[`check.js`](.github/scripts/check.js) runs in CI on every push and pull request ([`.github/workflows/check.yml`](.github/workflows/check.yml)), and before every release. To run it locally:

```sh
npm install --no-save n3
node .github/scripts/check.js
```

It checks that:

1. **Every RDF file is TriG and parses.**
2. **Every source is its current version.** For `ontology.trig` and every `<name>/ontology.trig`:
   - the version IRI matches the file's path and `versionInfo`;
   - the file holds a single graph, named by the version IRI;
   - every `owl:imports` is a version IRI that is either released or the current version of a source;
   - if the version is already released, the file holds exactly the snapshot's quads.
3. **Releases are never edited.** For every tag, no file in `.version/` at that tag has since been modified, deleted or renamed. This reads the tags, so CI checks out with `fetch-depth: 0`.

It prints any differences and exits with status 1 if a check fails.


## Documentation

The repository documents itself. GitHub Pages publishes it to `https://ontology.rdf.link/`, rendering each folder's `README.md` as that folder's page:

| Source | Published at |
|---|---|
| `README.md` | `https://ontology.rdf.link/` |
| `<name>/README.md` | `https://ontology.rdf.link/<name>/` |
| `<name>/ontology.trig` | `https://ontology.rdf.link/<name>/ontology.trig` |

Each ontology's `rdfs:seeAlso` points to its published page, so the data links to its own documentation.

To add an ontology, create `<name>/ontology.trig` and `<name>/README.md`, and add a row to [Ontologies](#ontologies).

For this to keep working:

- Keep Jekyll on. Don't add `.nojekyll`, `index.html` or `index.md`, which would replace the `README.md` pages.
- Keep [`CNAME`](CNAME) set to `ontology.rdf.link`.
- Link between pages with relative links to `.md` files. GitHub Pages rewrites them to the published pages.

GitHub Pages only serves static files: it can't do content negotiation. Dereferencing `https://ns.rdf.link/` IRIs is handled separately. Jekyll also skips folders starting with a dot, so `.version/` is not published to `ontology.rdf.link`.

### Serving ontology IRIs

- `https://ns.rdf.link/<path>/` is served from `<path>/ontology.trig`, the latest version.
- `https://ns.rdf.link/<path>/<version>` is served from `.version/<path>/<version>.trig`.

Either way:

- **By default, and for `text/turtle`:** the contents of the named graph, as Turtle. OWL has no named graphs: `owl:imports` reads a single graph and expects to find an ontology whose version IRI is the one it fetched. Served as TriG, the data would sit outside the default graph, and imports would find nothing.
- **For `application/trig`:** the file as it is, with its named graph.


## Licence

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [`LICENSE`](LICENSE).
