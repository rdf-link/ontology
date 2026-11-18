# Examples of defining ontologies in RDF Link

Example ontology descriptions, each checked against the [shapes for defining ontologies](../ontology-shapes/README.md) `https://ns.rdf.link/ontology-shapes/0.1.0` by the [tests](../ontology-tests/README.md).

| File | Graph | Validation |
|---|---|---|
| [`recipe.trig`](recipe.trig) | `https://example.rdf.link/ontology-examples/recipe/0.1.0` | Conforms |
| [`menu-missing-title.trig`](menu-missing-title.trig) | `https://example.rdf.link/ontology-examples/menu-missing-title/0.1.0` | Fails `DeclaredLanguageTextShape`: it declares Portuguese but has no title in Portuguese |
| [`pantry-no-compatibility.trig`](pantry-no-compatibility.trig) | `https://example.rdf.link/ontology-examples/pantry-no-compatibility/0.1.0` | Fails `OntologyShape`: it has a prior version but does not say whether it is backward compatible with it |
| [`kitchen-property-without-range.trig`](kitchen-property-without-range.trig) | `https://example.rdf.link/ontology-examples/kitchen-property-without-range/0.1.0` | Fails `PropertyShape`: its property has no range |
