# Defining ontologies in RDF Link

Defines the terms used to describe RDF Link ontologies: their titles, creators, versions, licences and languages.

- [`ontology.trig`](ontology.trig): the ontology `https://ns.rdf.link/ontology/`, version `https://ns.rdf.link/ontology/1.0.0`.
- [`shapes.trig`](shapes.trig): its shapes `https://ns.rdf.link/ontology/shapes`, version `https://ns.rdf.link/ontology/shapes/1.0.0`.
- [`example.trig`](example.trig): a conforming ontology description, in the graph `https://ns.rdf.link/ontology/example/1.0.0`.


## Shapes

SHACL shapes that check an RDF Link ontology: its description, its classes and properties, and its shapes. Every ontology in this repository, and these shapes themselves, conform to them.

Text in all four languages means exactly one language-tagged string in each of `en`, `fr`, `es` and `pt`.


### `ClassShape`

Targets `owl:Class`.

| Property | Constraint |
|---|---|
| `rdfs:subClassOf` | at least one IRI |
| `rdfs:isDefinedBy` | exactly one IRI |
| `rdfs:label`, `rdfs:comment` | text in all four languages |


### `NodeShapeShape`

Targets `sh:NodeShape`.

| Property | Constraint |
|---|---|
| `rdfs:isDefinedBy` | exactly one IRI |
| `rdfs:label`, `rdfs:comment` | text in all four languages |


### `OntologyShape`

Targets `ontology:Ontology` and the subject of any property whose domain it is.

| Property | Constraint |
|---|---|
| `rdf:type` | includes `owl:Ontology` |
| `owl:imports` | IRIs |
| `owl:versionIRI` | exactly one IRI |
| `title`, `description` | text in all four languages |
| `creator` | at least one, an IRI or blank node conforming to `OntologyCreatorShape` |
| `issued` | exactly one `xsd:date`, no later than `modified` |
| `modified` | exactly one `xsd:date` |
| `versionInfo` | exactly one semantic version, such as `1.0.0` |
| `license` | exactly `<https://creativecommons.org/licenses/by/4.0/>` |
| `language` | at least one IRI matching the [EU language authority](http://publications.europa.eu/resource/authority/language) pattern `…/language/<CODE>` |
| `preferredNamespacePrefix` | exactly one `xsd:string` usable as a Turtle prefix |
| `preferredNamespaceUri` | exactly one `xsd:anyURI` ending in `/` |
| `priorVersion` | at most one IRI. If present, the ontology also needs `backwardCompatibleWith` or `incompatibleWith` |
| `backwardCompatibleWith` | IRIs, never also `incompatibleWith` |
| `incompatibleWith` | IRIs |
| `rdfs:seeAlso` | at least one IRI |


### `OntologyCreatorShape`

Targets `ontology:OntologyCreator` and the subject of `creatorName`.

| Property | Constraint |
|---|---|
| `creatorName` | exactly one non-empty `xsd:string` |


### `PropertyShape`

Targets `owl:AnnotationProperty`, `owl:DatatypeProperty` and `owl:ObjectProperty`.

| Property | Constraint |
|---|---|
| `rdfs:subPropertyOf` | at least one IRI |
| `rdfs:range` | at least one IRI |
| `rdfs:isDefinedBy` | exactly one IRI |
| `rdfs:label`, `rdfs:comment` | text in all four languages |


### `PropertyShapeShape`

Targets `sh:PropertyShape` and the object of `sh:property`.

| Property | Constraint |
|---|---|
| `sh:path` | exactly one |
| `sh:name` | text in all four languages |
