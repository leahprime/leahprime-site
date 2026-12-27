---
type: page
title: Field notes
description: "Bullet or number lists, a few short paragraphs, usually about one particular topic or idea."
quartz-properties: false
---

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
