---
type: page
title: Writing
description: Field Notes, Reflections, and Essays.
quartz-properties: false
---

## [[field-notes|Field Notes]]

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
    name: Field Notes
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
