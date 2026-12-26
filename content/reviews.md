---
type: page
title: Reviews
description: "Books, Opera, maybe film or games (we'll see). Personal reflections on a particular piece of media."
quartz-properties: false
---

```base
filters:
  and:
    - type == "leahpri-post"
    - status == "posted"
    - form == "review"
formulas:
  post: link(file, title)
  date: published.format("MMM D, YYYY")
views:
  - type: list
    name: Reviews
    order: [formula.post, formula.date]
    sort:
      - property: published
        direction: DESC
      - property: title
        direction: ASC
```
