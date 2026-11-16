# RDF Link

RDF Link is a family of multilingual ontologies, each in its own namespace under `https://ns.rdf.link/`, following the principles below.

## Ontologies

| File | IRI | Purpose | Documentation |
|---|---|---|---|
| [`ontology.trig`](ontology.trig) | `https://ns.rdf.link/` | Root ontology. Imports a version of each RDF Link vocabulary. | [ontology.rdf.link/](https://ontology.rdf.link/) |
| [`ontology/ontology.trig`](ontology/ontology.trig) | `https://ns.rdf.link/ontology/` | Terms for describing ontologies: title, creator, version, licence, languages. | [ontology.rdf.link/ontology/](https://ontology.rdf.link/ontology/) |


## Shapes

An ontology that defines classes and properties also has [SHACL](https://www.w3.org/TR/shacl/) shapes, and example data that conforms to them, in its folder. The shapes for `https://ns.rdf.link/<name>/` form an ontology of their own, `https://ns.rdf.link/<name>/shapes`. Ontologies never import their shapes: the shapes import the ontology.

| Shapes | IRI | Validates | Example | Documentation |
|---|---|---|---|---|
| [`ontology/shapes.trig`](ontology/shapes.trig) | `https://ns.rdf.link/ontology/shapes` | `https://ns.rdf.link/ontology/` | [`ontology/example.trig`](ontology/example.trig) | [ontology.rdf.link/ontology/#shapes](https://ontology.rdf.link/ontology/#shapes) |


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

The namespace is `https://ns.rdf.link/<name>/`, bound to `:`. The root `ontology.trig` is the exception: it defines no terms, so it binds `:` to `https://ns.rdf.link/ontology/`, whose terms describe its header.

### Shapes and examples

An ontology folder can also hold, in the same layout:

- `<name>/shapes.trig`: the shapes, in a named graph `https://ns.rdf.link/<name>/shapes/<version>`, their version IRI. The namespace `https://ns.rdf.link/<name>/shapes/` is bound to `:`, and the ontology's namespace to its preferred prefix. Inside the graph come `## Ontology`, the header described like any ontology's, so the shapes conform to the shapes that check ontologies, then `## Shapes`.
- `<name>/example.trig`: data that conforms to the shapes, in a named graph `https://ns.rdf.link/<name>/example/<version>`.

In `## Shapes`, alphabetical, there is one `sh:NodeShape` per class, named `<Class>Shape`. Each node shape:

- targets its class, and the subjects of every property whose domain is that class, since the data may not state the class;
- has an `rdfs:label` and `rdfs:comment` in all four languages;
- has one property shape per property, each with an `sh:name` in all four languages.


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
- Shapes and example data share their ontology's version. For version `<version>` of `https://ns.rdf.link/<name>/`, the shapes have `versionInfo "<version>"`, import `https://ns.rdf.link/<name>/<version>`, and are named `https://ns.rdf.link/<name>/shapes/<version>`. The example data's graph is `https://ns.rdf.link/<name>/example/<version>`. Bumping an ontology therefore bumps its shapes and example too, even when they don't change. Shapes link to their own prior version, for example `<https://ns.rdf.link/ontology/shapes/1.0.0>`.

### Imports

Every `owl:imports` takes a version IRI, never an ontology IRI. A version then always pulls in the same ontologies, and an import closure never holds two versions of the same ontology, which OWL forbids.

Changing an ontology therefore means changing every ontology that imports it, up to the root. Each importer takes the largest bump among its changed imports: a patch release of an import gives a patch release, a breaking release gives a major one.

### Releases

A release is a version of the root ontology. It is tagged with that version, for example `1.0.0`, and freezes every ontology at its version IRI at that point.

To release:

1. Bump `versionInfo`, `owl:versionIRI`, the graph name and `modified` of every changed ontology, and add `priorVersion` and a compatibility link. Do the same for its shapes, and bump its example's graph name.
2. Do the same for every importer in turn, up to the root (see [Imports](#imports)). The root changes with every release.
3. Merge to `main` with the [automated checks](#automated-checks) passing.
4. Run the **Release** workflow ([`.github/workflows/release.yml`](.github/workflows/release.yml)) from the Actions tab.

The workflow copies every ontology, shapes graph and example whose version has no snapshot yet to `.version/`, where the path mirrors the version IRI:

| Version IRI | Snapshot |
|---|---|
| `https://ns.rdf.link/<path>/<version>` | `.version/<path>/<version>.trig` |
| `https://ns.rdf.link/1.0.0` | `.version/1.0.0.trig` |
| `https://ns.rdf.link/ontology/1.0.0` | `.version/ontology/1.0.0.trig` |
| `https://ns.rdf.link/ontology/shapes/1.0.0` | `.version/ontology/shapes/1.0.0.trig` |
| `https://ns.rdf.link/ontology/example/1.0.0` | `.version/ontology/example/1.0.0.trig` |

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
npm install --no-save n3@2 rdf-validate-shacl@0.6 @zazuko/env-node@3
node .github/scripts/check.js
```

It checks that:

1. **Every RDF file is TriG and parses.**
2. **Every file is its current version.** For `ontology.trig`, every `<name>/ontology.trig`, and every `<name>/shapes.trig` and `<name>/example.trig`:
   - the version IRI matches the file's path and `versionInfo`, and shapes and examples are at their ontology's version;
   - the file holds a single graph, named by the version IRI;
   - every `owl:imports` is a version IRI that is either released or the current version of a file, and shapes import their ontology at the same version;
   - after a first release, an ontology or its shapes link to the latest earlier snapshot with `priorVersion` and a compatibility link;
   - if the version is already released, the file holds exactly the snapshot's quads.
3. **Everything conforms to the shapes.** Every ontology, shapes graph and example, each on its own, conforms to all the shapes graphs together.
4. **Releases are never edited.** For every tag, no file in `.version/` at that tag has since been modified, deleted or renamed. This reads the tags, so CI checks out with `fetch-depth: 0`.

It prints any differences and exits with status 1 if a check fails.


## Documentation

The repository documents itself. GitHub Pages publishes it to `https://ontology.rdf.link/`, rendering each folder's `README.md` as that folder's page:

| Source | Published at |
|---|---|
| `README.md` | `https://ontology.rdf.link/` |
| `<name>/README.md` | `https://ontology.rdf.link/<name>/` |
| `<name>/ontology.trig` | `https://ontology.rdf.link/<name>/ontology.trig` |
| `<name>/shapes.trig` | `https://ontology.rdf.link/<name>/shapes.trig` |
| `<name>/example.trig` | `https://ontology.rdf.link/<name>/example.trig` |

Each ontology's `rdfs:seeAlso` points to its published page, so the data links to its own documentation. Shapes are documented in a `## Shapes` section of their ontology's page, and their `rdfs:seeAlso` is `https://ontology.rdf.link/<name>/#shapes`.

To add an ontology, create `<name>/ontology.trig` and `<name>/README.md`, and add a row to [Ontologies](#ontologies). If it defines classes and properties, also create `<name>/shapes.trig` and `<name>/example.trig`, document the shapes in its `README.md`, and add a row to [Shapes](#shapes).

For this to keep working:

- Keep Jekyll on. Don't add `.nojekyll`, `index.html` or `index.md`, which would replace the `README.md` pages.
- Keep [`CNAME`](CNAME) set to `ontology.rdf.link`.
- Link between pages with relative links to `.md` files. GitHub Pages rewrites them to the published pages.

GitHub Pages only serves static files: it can't do content negotiation. Dereferencing `https://ns.rdf.link/` IRIs is handled separately. Jekyll also skips folders starting with a dot, so `.version/` is not published to `ontology.rdf.link`.

### Serving ontology IRIs

- `https://ns.rdf.link/<path>/` is served from `<path>/ontology.trig`, the latest version.
- `https://ns.rdf.link/<name>/shapes` and `https://ns.rdf.link/<name>/example` are served from `<name>/shapes.trig` and `<name>/example.trig`, the latest versions.
- `https://ns.rdf.link/<path>/<version>` is served from `.version/<path>/<version>.trig`. This covers shapes and examples too, for example `https://ns.rdf.link/ontology/shapes/1.0.0` from `.version/ontology/shapes/1.0.0.trig`.

Either way:

- **By default, and for `text/turtle`:** the contents of the named graph, as Turtle. OWL has no named graphs: `owl:imports` reads a single graph and expects to find an ontology whose version IRI is the one it fetched. Served as TriG, the data would sit outside the default graph, and imports would find nothing.
- **For `application/trig`:** the file as it is, with its named graph.


## Licence

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [`LICENSE`](LICENSE).
