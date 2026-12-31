---
type: page
title: Film
description: "Documenting film: what I watched, by year, with ratings."
quartz-properties: false
---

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
