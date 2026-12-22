# RDF Link

[RDF Link](https://ns.rdf.link/) is a family of multilingual [OWL](https://en.wikipedia.org/wiki/Web_Ontology_Language) ontologies following the principles below, it is envisaged to be [FAIR](https://en.wikipedia.org/wiki/FAIR_data).

[RDF](https://en.wikipedia.org/wiki/Resource_Description_Framework) is at the heart of [Semantic Web](https://en.wikipedia.org/wiki/Semantic_Web) technologies, extending the [World Wide Web](https://en.wikipedia.org/wiki/World_Wide_Web) to make [Internet](https://en.wikipedia.org/wiki/Internet) data [machine-readable](https://en.wikipedia.org/wiki/Machine-readable_medium_and_data), enabling [decentralisation](https://en.wikipedia.org/wiki/Decentralized_web) and [federated querying](https://en.wikipedia.org/wiki/SPARQL) accross [trusted](https://en.wikipedia.org/wiki/Wikipedia:Trust_network) and [reliable](https://en.wikipedia.org/wiki/Wikipedia:Reliable_sources) data sources.

***Note: This document uses [RFC 6570: URI Template](https://www.rfc-editor.org/info/rfc6570/) to define IRI naming conventions.***

## Namespace

Namespaces start at the root of the NS subdomain: `https://ns.example.org/`.

Namespaces define ontologies whose IRIs end in slash: `https://ns.example.org/{ontology}/`.

Namespaces use exclusively 303 IRIs.

Namespaces serve the root ontology at their base.

Namespaces are flat because information is not hierarchical, it is a graph.

The root ontology imports a version of each ontology defined in its namespace.

Namespace ontologies use lowercase hyphenated names for their namespace segment: `https://ns.example.org/{example-hyphenated-name-ontology}/`.


## Ontologies

Ontologies are OWL: `<https://ns.example.org/{ontology-name}/> a owl:Ontology .`.

Ontologies are defined by themselves: `<https://ns.example.org/{ontology-name}/> rdfs:isDefinedBy <https://ns.example.org/{ontology-name}/> .`.

Ontologies relate to their documentation: `<https://ns.example.org/{ontology-name}/> rdfs:seeAlso <https://ontology.example.org/{ontology-name}/> .`.

### Versioning

Ontologies are versioned using semantic version numbers: `<https://ns.example.org/{ontology-name}/> owl:versionInfo "{MAJOR}.{MINOR}.{PATCH}"`.

Ontologies start on a minor version: `0.1.0` (signaling early development, where anything may change at any time).

Ontologies reach their first major version only after significant usage and testing: `1.0.0`.

Ontologies are version controlled in [TriG files](https://en.wikipedia.org/wiki/TriG_(syntax)): `ontology.trig`.

Ontologies versions are created in the named graph corresponding to their version: `<https://ns.example.org/{ontology-name}/{MAJOR}.{MINOR}.{PATCH}> { <https://ns.example.org/{ontology-name}/> a owl:Ontology . }`.

Ontologies' version IRI is the named graph they are created in: `<https://ns.example.org/{ontology-name}/> owl:versionIRI <https://ns.example.org/{ontology-name}/{MAJOR}.{MINOR}.{PATCH}>`.

Ontologies state whether they are deprecated: `<https://ns.example.org/{ontology-name}/> owl:deprecated false`.

Ontologies point to their current version, their own version IRI when they are the latest version: `<https://ns.example.org/{ontology-name}/> o:hasCurrentVersion <https://ns.example.org/{ontology-name}/{MAJOR}.{MINOR}.{PATCH}>`.

Deprecated ontologies point to the version that replaces them: `<https://ns.example.org/{ontology-name}/> owl:deprecated true ; o:isReplacedBy <https://ns.example.org/{ontology-name}/{MAJOR}.{MINOR}.{PATCH}> .`.


### Shapes

Shapes are written using the [Shapes Constraint Language (SHACL)](https://www.w3.org/TR/shacl/).

Shapes graphs are OWL ontologies via their version IRI: `<https://shapes.example.org/{ontology-name}/> a owl:Ontology ; owl:versionIRI <https://shapes.example.org/{ontology-name}/{MAJOR}.{MINOR}.{PATCH}> .`.

The RDF Link namespace for shapes is `https://shapes.rdf.link/`.

Shapes ontologies import their corresponding ontology version: `<https://shapes.example.org/{ontology-name}/> owl:imports <https://ns.example.org/{ontology-name}/{MAJOR}.{MINOR}.{PATCH}> .`.


## Data shapes test suite

### Example data

Ontologies have example data graphs, checked against their shapes.

Ontologies point to their valid example data graphs via `o:example`, a subproperty of `vann:example`.

Example data graphs live in `https://example.rdf.link/{ontology-name}-examples/{example-id}/{MAJOR}.{MINOR}.{PATCH}`, one graph per file: `{ontology-name}/example/{example-id}.trig`.

Some example data graphs will be valid, others will illustrate validation errors.

The RDF Link namespace for example data graphs is `https://example.rdf.link/`.

Example data graphs point to their corresponding shapes graph via `sh:shapesGraph`.


### Test manifest

Test manifests use the [validation ontology](validation/validation.trig), which specialises the [SHACL test suite](https://w3c.github.io/data-shapes/data-shapes-test-suite/) vocabulary: `<https://test.example.org/{ontology-name}/> a validation:Manifest .`.

Test manifests are created in the named graph corresponding to their version: `<https://test.example.org/{ontology-name}/{MAJOR}.{MINOR}.{PATCH}>`.

Ontologies point to their test manifest graph via `o:testManifest`, a subproperty of `rdfs:seeAlso`: `<https://ns.example.org/{ontology-name}/> o:testManifest <https://test.example.org/{ontology-name}/{MAJOR}.{MINOR}.{PATCH}>`.

The RDF Link namespace for test manifests is `https://test.rdf.link/`.

Test manifests validate the ontology, its shapes and every example data graph against the shapes, and state the validation report each is expected to give.


## Internationalisation

Every term defined by RDF Link ontologies is labelled and described in at least English, French, Spanish and Brazilian Portuguese.


## Property order

```
<x>
    a owl:Ontology ;
    rdfs:isDefinedBy <https://ns.rdf.link/> ;
    rdfs:seeAlso <https://ontology.rdf.link/> ;
    owl:imports <https://ns.rdf.link/ontology/0.1.0> ;
    owl:versionInfo "0.1.0" ;
    owl:versionIRI <https://ns.rdf.link/0.1.0> ;
```

## Inferencing

Domains and ranges never let inference derive a false triple.


## File layout

Every RDF file is TriG. Each ontology has a folder, which also holds its shapes, its test manifest and, in `example/`, its examples.

| File | Named graph |
|---|---|
| `ontology.trig` | `https://ns.rdf.link/<version>`, the root ontology |
| `<name>/<name>.trig` | `https://ns.rdf.link/<name>/<version>` |
| `<name>/shapes.trig` | `https://shapes.rdf.link/<name>/<version>` |
| `<name>/example/<example-id>.trig` | `https://example.rdf.link/<name>-examples/<example-id>/<version>` |
| `<name>/test-manifest.trig` | `https://test.rdf.link/<name>/<version>` |

Each file holds a single named graph, named by its current [version IRI](#versioning). It starts with an SPDX header:

```trig
# SPDX-License-Identifier: CC-BY-4.0
# SPDX-FileCopyrightText: <year> <creator>
```

Then come `## Namespaces`, SPARQL-style `prefix` declarations for the prefixes the file uses, alphabetical, IRIs aligned, and `## Graph`, the named graph. Inside the graph, indented by four spaces, come these sections in order. Leave out empty sections. All sections are separated by two blank lines.

1. `## Ontology`: the header.
1. `## Classes`: alphabetical.
1. `## Properties`: alphabetical.
1. `## Individuals`: grouped by class under a `### <Class>` heading, classes and individuals alphabetical.

```trig
## Graph
<https://ns.rdf.link/ontology/0.1.0> {
    ## Ontology
    <https://ns.rdf.link/ontology/>
        a owl:Ontology ;
        owl:versionIRI <https://ns.rdf.link/ontology/0.1.0> ;
        ...
    .
}
```

The namespace is `https://ns.rdf.link/<name>/`, bound to `:`. The root `ontology.trig` is the exception: it defines no terms, so it binds `:` to `https://ns.rdf.link/ontology/`, whose terms describe its header.

### Shapes

`<name>/shapes.trig` binds its namespace `https://shapes.rdf.link/<name>/` to `:`, and the ontology's namespace to its preferred prefix. Inside the graph come `## Ontology`, the header described like any ontology's, so the shapes conform to the shapes that check ontologies, then `## Shapes`.

In `## Shapes`, alphabetical, there is one `sh:NodeShape` per class, named `<Class>Shape`. Each node shape:

- targets its class, and the subjects of every property whose domain is that class, since the data may not state the class;
- has an `rdfs:label` and `rdfs:comment` in all four languages;
- has one property shape per property, each with an `sh:name` in all four languages.

A standard class can have a shape too, named the same way: `ClassShape` checks every `owl:Class`. Never target `rdfs:Class` or `rdf:Property`, since RDFS inference gives those types to every standard term the ontology specialises.


### Examples

`<name>/example/<example-id>.trig` holds one example, named for what it shows, such as `recipe` or `menu-missing-title`. Its graph first names the shapes it is checked against, then describes an ontology in the same sections as any ontology file:

```trig
## Graph
<https://example.rdf.link/ontology-examples/recipe/0.1.0> {
    <https://example.rdf.link/ontology-examples/recipe/0.1.0>
        sh:shapesGraph <https://shapes.rdf.link/ontology/0.1.0> .

    ## Ontology
    ...
}
```

An example that fails its shapes says so in its graph heading, naming the shape and the reason: `## Graph: fails PropertyShape, as its property has no range`. The ontology links its conforming examples with `:example`.


### Tests

`<name>/test-manifest.trig` holds a test manifest, described with the [validation ontology](validation/validation.trig), whose namespace `https://ns.rdf.link/validation/` it binds to `:`. Inside the graph come `## Manifest`, a `:Manifest` listing every test in `:entries`, then the tests, grouped by what they check: `## Ontologies`, `## Shapes` and `## Examples`.

Each test has an `rdfs:label`, a `:validation` naming its `:dataGraph` and `:shapesGraph`, and the `sh:ValidationReport` it expects as `:result`. Data and shapes graphs are named by their version IRIs, the graph names in this repository's files. Add a test, and a failing example, with every new constraint. The ontology links its test manifest with `:testManifest`.


## Ontology definition

Model the header on [`ontology/ontology.trig`](ontology/ontology.trig).

**Write these standard terms literally.** Tools read them directly, not through inference:

- `a owl:Ontology`, `owl:versionInfo`, `owl:versionIRI` and `owl:imports`.
- `rdfs:label`, `rdfs:comment`, `rdfs:isDefinedBy` and `rdfs:seeAlso`. These also describe classes and properties, so they can't take an RDF Link domain (see [Domains](#domains)).

**Values:**

- **Creator:** a blank node or IRI with `creatorName`, not a string.
- **Contributor and publisher:** optional, blank nodes or IRIs with `contributorName` or `publisherName`, not strings.
- **Copyright notice:** optional, a plain string with no language tag. It doesn't replace the licence.
- **Citation:** optional, the IRI of a resource the ontology cites, such as the specification it implements.
- **Languages:** IRIs from the [EU Publications Office language list](http://publications.europa.eu/resource/authority/language), declared on every ontology. Annotations don't carry over through imports.
- **Licence:** CC BY 4.0.
- **See also:** `https://ontology.rdf.link/<name>/`.


## Versioning

- Semantic versions: `owl:versionInfo "0.1.0"`.
- The ontology IRI `https://ns.rdf.link/<name>/` is the latest version. The version IRI `https://ns.rdf.link/<name>/<version>` (no trailing slash) names one version, and is also the name of the graph that holds it. The root ontology's is `https://ns.rdf.link/<version>`.
- `issued` is the first release date. `modified` is the current version's date. `created`, which is optional, is the date work on the ontology began, no later than `issued`.
- From the second release, add `priorVersion` and either `backwardCompatibleWith` or `incompatibleWith`. All three take version IRIs, for example `<https://ns.rdf.link/ontology/0.1.0>`, never ontology IRIs.
- `replaces` is optional and names what an ontology supersedes, which can be a different ontology. It is the inverse of `isReplacedBy`, and does not stand in for `priorVersion`.
- Shapes, examples and tests share their ontology's version. For version `<version>` of `https://ns.rdf.link/<name>/`, the shapes have `owl:versionInfo "<version>"`, import `https://ns.rdf.link/<name>/<version>`, and are named `https://shapes.rdf.link/<name>/<version>`. The examples' graphs are `https://example.rdf.link/<name>-examples/<example-id>/<version>`, and the test manifest's is `https://test.rdf.link/<name>/<version>`. Bumping an ontology therefore bumps its shapes, examples and tests too, even when they don't change. Shapes link to their own prior version, for example `<https://shapes.rdf.link/ontology/0.1.0>`.

### Imports

Every `owl:imports` takes a version IRI, never an ontology IRI. A version then always pulls in the same ontologies, and an import closure never holds two versions of the same ontology, which OWL forbids.

Changing an ontology therefore means changing every ontology that imports it, up to the root. Each importer takes the largest bump among its changed imports: a patch release of an import gives a patch release, a breaking release gives a major one.

### Releases

A release is a version of the root ontology. It is tagged with that version, for example `1.0.0`, and freezes every ontology at its version IRI at that point.

To release:

1. Bump `versionInfo`, `owl:versionIRI`, the graph name and `modified` of every changed ontology, and add `priorVersion` and a compatibility link. Do the same for its shapes, and bump the graph names of its examples and tests.
1. Do the same for every importer in turn, up to the root (see [Imports](#imports)). The root changes with every release.
1. Merge to `main` with the [automated checks](#automated-checks) passing.
1. Run the **Release** workflow from the Actions tab. It is not written yet (see [Planned checks](#planned-checks)).

The workflow copies every ontology whose version has no snapshot yet to `.version/`, where the path mirrors the version IRI:

| Version IRI | Snapshot |
|---|---|
| `https://ns.rdf.link/<path>/<version>` | `.version/<path>/<version>.trig` |
| `https://ns.rdf.link/1.0.0` | `.version/1.0.0.trig` |
| `https://ns.rdf.link/ontology/1.0.0` | `.version/ontology/1.0.0.trig` |

How shapes, examples and test manifests, which live on `https://shapes.rdf.link/`, `https://example.rdf.link/` and `https://test.rdf.link/`, are snapshotted is not decided yet.

Then it commits the snapshots to `main`, tags that commit with the root version and publishes the GitHub release. It refuses a version that is already tagged.

Never write or edit `.version/` by hand. Once a version is released, its source must keep matching its snapshot, so any later edit to an ontology needs a new version.


## Defining terms

Order the statements as: type, superclass or superproperty, `rdfs:isDefinedBy`, domain, range, `rdfs:label`, `rdfs:comment`.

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
- Named individuals use `PascalCase`, and never share a name with a class.
- Labels are plain words: "Ontology creator" for a class, "preferred namespace URI" for a property.
- Comments are one sentence about the domain, for example "The title of an ontology.", not "of something".
- Translations should read naturally rather than word for word.

### Property types

A property that specialises an annotation property is an `owl:AnnotationProperty`. Dublin Core terms don't specialise `rdfs:label`; add it as a second superproperty where labels are wanted, for example `rdfs:subPropertyOf dc:title, rdfs:label`.

### Named individuals

When a property takes one of a set of values that an ontology defines, give the set a class, a subclass of `skos:Concept`, and each value a named individual of that class. The property is an `owl:ObjectProperty` whose range is the class.

```trig
:Numbered
    a owl:NamedIndividual, :HeadingStyle ;
    rdfs:isDefinedBy <https://ns.rdf.link/page/> ;
    rdfs:label "numbered"@en, "numérotés"@fr, "numerados"@es, "numerados"@pt ;
    rdfs:comment "The heading style that numbers each heading by its place in the page, such as 1, 1.1 and 1.2."@en, "Le style de titres qui numérote chaque titre selon sa place dans la page, comme 1, 1.1 et 1.2."@fr, "El estilo de encabezados que numera cada encabezado según su lugar en la página, como 1, 1.1 y 1.2."@es, "O estilo de títulos que numera cada título de acordo com o seu lugar na página, como 1, 1.1 e 1.2."@pt ;
.
```

A range doesn't reject other values: inference only gives them the class. Shapes check that a value is one of the individuals.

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
| Names, identifiers, versions, copyright notices | `xsd:string` |
| Dates | `xsd:date` |
| URI literals | `xsd:anyURI` |
| Resources | The target class. Use an IRI or blank node, never a literal. |

Under RDFS inference, a range classifies every value, and a shape that targets the class then checks it. Use an RDF Link class only when every value is described as its shape requires. `creator` has the range `OntologyCreator`, since a creator is described where it is used. `priorVersion` has the range `owl:Ontology`, since an earlier version is only named, not described.


## Checking a file

Parse it with [N3.js](https://github.com/rdfjs/N3.js) (`npm install n3`):

```sh
node -e 'const {Parser}=require("n3");console.log(new Parser({format:"TriG"}).parse(require("fs").readFileSync(process.argv[1],"utf8")).length,"quads OK")' ontology/ontology.trig
```

Then run the [automated checks](#automated-checks), and check what they can't:

- no domain or range misclassifies;
- translations read naturally;
- the file follows the [layout](#file-layout).

### Automated checks

[`parse.js`](.github/scripts/parse.js) runs in CI on every push and pull request ([`.github/workflows/CI.yml`](.github/workflows/CI.yml)). It checks that every RDF file Git tracks parses. To run it locally:

```sh
npm install --no-save n3@2
node .github/scripts/parse.js
```


### Planned checks

The checks below, and the Release workflow, are not written yet:

1. **Every file is its current version.** For `ontology.trig` and every `<name>/<name>.trig`, `<name>/shapes.trig`, `<name>/example/<example-id>.trig` and `<name>/test-manifest.trig`:
   - the version IRI matches the file's path and `owl:versionInfo`, and shapes, examples and tests are at their ontology's version;
   - the file holds a single graph, named by the version IRI;
   - every `owl:imports` is a version IRI that is either released or the current version of a file, shapes import their ontology at the same version, and the root ontology imports the current version of every other ontology;
   - after a first release, an ontology or its shapes link to the latest earlier snapshot with `priorVersion` and a compatibility link;
   - if the version is already released, the file holds exactly the snapshot's quads.
1. **Every term is defined.** Every `https://ns.rdf.link/` IRI used in a file is an ontology, class, property or shape defined in the current files, or a current or released version IRI. This catches misspelt terms.
1. **Shapes cover, accept and reject.**
   - Every class an ontology defines has its `<Class>Shape`, which targets the class and, for every property whose domain it is, targets its subjects and has a property shape.
   - Every test in a [test manifest](#tests) gives the validation report it expects.
1. **Releases are never edited.** For every tag, no file in `.version/` at that tag has since been modified, deleted or renamed. This reads the tags, so CI checks out with `fetch-depth: 0`.


## Documentation

The repository documents itself. GitHub Pages publishes it to `https://ontology.rdf.link/`, rendering each folder's `README.md` as that folder's page:

| Source | Published at |
|---|---|
| `README.md` | `https://ontology.rdf.link/` |
| `<folder>/README.md` | `https://ontology.rdf.link/<folder>/` |
| `<folder>/<file>.trig` | `https://ontology.rdf.link/<folder>/<file>.trig` |

Each ontology's `rdfs:seeAlso` points to its published page, so the data links to its own documentation. Shapes are documented on their ontology's page, `https://ontology.rdf.link/<name>/`, which their `rdfs:seeAlso` points to too.

To add an ontology, create `<name>/<name>.trig` and `<name>/README.md`, import it from the root ontology, and add a row to [Contents](#contents). If it defines classes and properties, also create `<name>/shapes.trig`, `<name>/test-manifest.trig` and `<name>/example/`, as described in [File layout](#file-layout), and import the shapes from the root ontology too.

For this to keep working:

- Keep Jekyll on. Don't add `.nojekyll`, `index.html` or `index.md`, which would replace the `README.md` pages.
- Keep [`CNAME`](CNAME) set to `ontology.rdf.link`.
- Link between pages with relative links to `.md` files. GitHub Pages rewrites them to the published pages.

GitHub Pages only serves static files: it can't do content negotiation. Dereferencing `https://ns.rdf.link/` IRIs is handled separately. Jekyll also skips folders starting with a dot, so `.version/` is not published to `ontology.rdf.link`.

### Serving ontology IRIs

- `https://ns.rdf.link/<name>/` is served from `<name>/<name>.trig`, the latest version.
- `https://ns.rdf.link/<name>/<version>` is served from `.version/<name>/<version>.trig`, for example `https://ns.rdf.link/ontology/1.0.0` from `.version/ontology/1.0.0.trig`.
- `https://shapes.rdf.link/`, `https://example.rdf.link/` and `https://test.rdf.link/` are not served yet.

Either way:

- **By default, and for `text/turtle`:** the contents of the named graph, as Turtle. OWL has no named graphs: `owl:imports` reads a single graph and expects to find an ontology whose version IRI is the one it fetched. Served as TriG, the data would sit outside the default graph, and imports would find nothing.
- **For `application/trig`:** the file as it is, with its named graph.


## Contents

| File | IRI | Purpose |
|---|---|---|
| [`ontology.trig`](ontology.trig) | `https://ns.rdf.link/` | Root ontology. Imports a version of each RDF Link vocabulary. |
| [`ontology/ontology.trig`](ontology/ontology.trig) | `https://ns.rdf.link/ontology/` | Terms for describing ontologies. |
| [`ontology/shapes.trig`](ontology/shapes.trig) | `https://shapes.rdf.link/ontology/` | Shapes that check ontologies. |
| [`ontology/example/`](ontology/example/) | `https://example.rdf.link/ontology-examples/` | Example ontology descriptions, valid and invalid. |
| [`ontology/test-manifest.trig`](ontology/test-manifest.trig) | `https://test.rdf.link/ontology/` | Tests of the ontologies, shapes and examples against the shapes. |
| [`validation/validation.trig`](validation/validation.trig) | `https://ns.rdf.link/validation/` | Terms for describing data validation. |
| [`validation/shapes.trig`](validation/shapes.trig) | `https://shapes.rdf.link/validation/` | Shapes that check test manifests. |
| [`validation/example/`](validation/example/) | `https://example.rdf.link/validation-examples/` | Example test manifests, valid and invalid. |
| [`validation/test-manifest.trig`](validation/test-manifest.trig) | `https://test.rdf.link/validation/` | Tests of the validation ontology, shapes and examples. |


## Licence

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [`LICENSE`](LICENSE).
