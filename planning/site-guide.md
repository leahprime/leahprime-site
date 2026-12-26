# Site guide

The rules for leahpri.me. `scripts/check-posts.mjs` checks most of them on every push.

## Categories

Every post has one category, set by `form`. Its category page and the homepage pick it up from there.

| Category    | `form`       | Page          | What it is                                                                                                                                            |
| ----------- | ------------ | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Field Notes | `field-note` | `field-notes` | Bullet or number lists and a few short paragraphs, usually about one topic or idea. Sometimes a couple of links to resources or references.           |
| Reflections | `reflection` | `reflections` | More structured than Field Notes, but still relatively unpolished. Personal reflections on something in my life or an experience.                     |
| Essays      | `essay`      | `essays`      | Broader and less (though still somewhat) personal. Not a diary entry, but meant to collect and organize thoughts and positions. Often with citations. |
| Reviews     | `review`     | `reviews`     | Personal reflections on a piece of media: books, opera, maybe film or games. The medium goes in `tags`.                                               |

## Titles and addresses

- Titles don't mention the category. It shows as `form` in the Properties box.
- The file name is the web address: lowercase with hyphens, the same as `slug`.
- All pages sit directly in `content/`, not in category folders, so changing a post's category never breaks its link.

## Properties

Posts use `type: leahpri-post` and these properties, in this order: `type`, `title`, `description`, `form`, `status`, `tags`, `created`, `modified`, `published`, `aliases`, `related`, `sources`, `slug`.

- `description` is in my own words, taken from the piece. It shows in link previews and search results.
- `status` is `posted` for anything in `content/`. Drafts don't go in this repo, which is public.
- Dates are `YYYY-MM-DD`. `modified` is for meaningful revisions, not typo fixes.
- Tags are lowercase with hyphens. Lists have one item per line.
- `related` lists other posts, and "See also" at the end shows the same ones. Leave out "See also" if there are none.

Other pages (home, About, category pages) use `type: page` and need a `title` and `description`.

## Post lists

- New (homepage) and the category pages fill themselves in from post properties. Don't edit them to add a post.
- New shows the latest 10 in two columns of five. Category pages do the same, then list older posts underneath in one long list. All lists run newest to oldest.
- Any list of posts shows the publication date after the link in small italics, like _Dec 26, 2026_.

## Homepage

The order is: intro, Start here, New, Categories, Find me elsewhere, Friends. "Find me elsewhere" is kept on the About page (`me.md`), and the homepage shows a copy, so edit it there. Graph view is off across the site, and the Explorer is hidden on the homepage.

## Links and embeds

- Link to other pages by file name, with the title as the text: `[[on-sleeping-well|On sleeping well]]`.
- Embed a post from X with `![](https://x.com/name/status/123)`, with nothing after the number.
- Citations (`[@key]`) need an entry in `bibliography.bib`.

## Publishing

1. Copy the finished piece into `content/`, named with its slug. Take out the template comments and any "Field Note - " in the title, and point links at site file names.
2. Set `status: posted` and `published`.
3. Run `node scripts/check-posts.mjs`.
4. Add it to Published in `planning/planning.md`.
5. Commit, then push `v5`. The site updates in about two minutes.

Pushing runs the check and a test build first, and stops if either finds a problem. To turn that on for a new computer, run `git config core.hooksPath .githooks` once.
