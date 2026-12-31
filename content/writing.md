---
type: page
title: Writing
description: Field notes, reflections, essays, reading, and film.
quartz-properties: false
enableToc: false
---

## [[field-notes|Field notes]]

```base
filters:
  and:
    - type == "leahpri-post"
    - status == "posted"
    - form == "field-note"
formulas:
  post: link(file, title)
  date: published.format("MMM D, YYYY")
views:
  - type: list
    name: Field notes
    order: [formula.post, formula.date]
    sort:
      - property: published
        direction: DESC
      - property: title
        direction: ASC
```

## [[reflections|Reflections]]

```base
filters:
  and:
    - type == "leahpri-post"
    - status == "posted"
    - form == "reflection"
formulas:
  post: link(file, title)
  date: published.format("MMM D, YYYY")
views:
  - type: list
    name: Reflections
    order: [formula.post, formula.date]
    sort:
      - property: published
        direction: DESC
      - property: title
        direction: ASC
```

## [[essays|Essays]]

```base
filters:
  and:
    - type == "leahpri-post"
    - status == "posted"
    - form == "essay"
formulas:
  post: link(file, title)
  date: published.format("MMM D, YYYY")
views:
  - type: list
    name: Essays
    order: [formula.post, formula.date]
    sort:
      - property: published
        direction: DESC
      - property: title
        direction: ASC
```

## [[reading|Reading]]

```base
filters:
  and:
    - type == "leahpri-post"
    - status == "posted"
    - form == "reading"
formulas:
  post: link(file, title)
  date: published.format("MMM D, YYYY")
views:
  - type: list
    name: Reading
    order: [formula.post, formula.date]
    sort:
      - property: published
        direction: DESC
      - property: title
        direction: ASC
```

## [[film|Film]]

```base
filters:
  and:
    - type == "leahpri-post"
    - status == "posted"
    - form == "film"
formulas:
  post: link(file, title)
  date: published.format("MMM D, YYYY")
views:
  - type: list
    name: Film
    order: [formula.post, formula.date]
    sort:
      - property: published
        direction: DESC
      - property: title
        direction: ASC
```
