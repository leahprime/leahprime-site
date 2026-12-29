---
type: page
title: Reading
description: "Documenting reading: books finished, in-progress, abandoned."
quartz-properties: false
---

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
