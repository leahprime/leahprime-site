---
type: page
title: Reflections
description: "More structured than Field Notes, but still relatively unpolished. Written as personal reflections on something in my life, an experience, etc."
quartz-properties: false
---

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
