---
type: page
title: Leah (Prime)
description: The personal site of Leah Prime, the name I use online to tweet, write, podcast, and livestream.
quartz-properties: false
enableToc: false
---

Hi, I'm [Leah (Prime)](https://x.com/leahprime). This is where I put longer-form writing, including notes, essays, reviews, and thoughts. It is a work-in-progress.

I'm always happy to connect with people doing interesting things. You can email me at [leahprime@proton.me](mailto:leahprime@proton.me).

## Start here

- [[me|Who is Leah (Prime)?]]

## New

<div class="new-posts">

```base
filters:
  and:
    - type == "leahpri-post"
    - status == "posted"
formulas:
  post: link(file, title)
  date: published.format("MMM D, YYYY")
views:
  - type: list
    name: New
    limit: 10
    order: [formula.post, formula.date]
    sort:
      - property: published
        direction: DESC
      - property: title
        direction: ASC
```

</div>

## Categories

<div class="categories">

- [[field-notes|Field notes]]
- [[reflections|Reflections]]
- [[essays|Essays]]
- [[reviews|Reviews]]
- [[reading|Reading]]
- [[film|Film]]

</div>

## Find me elsewhere

![[me#^elsewhere]]

## Friends

- [enantiomer](https://enantiomer.org/)
