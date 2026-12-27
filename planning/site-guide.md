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

- Titles and headings are in sentence case: capitalize the first word and names only, like "The DSM & mental health care". Category names (Field Notes, Reflections, Essays, Reviews) keep their capitals.
- Headings don't end with a colon.
- Titles don't mention the category. It shows in the breadcrumbs (Leah (Prime) > Writing > Field Notes > Title, in small, light type, from `quartz/components/PostBreadcrumbs.tsx`).
- Under the title, posts show one line with the date and tags in small, light type (`quartz/components/PostMeta.tsx`). The description isn't shown on the page. The properties box is off.
- The file name is the web address: lowercase with hyphens, the same as `slug`.
- All pages sit directly in `content/`, not in category folders, so changing a post's category never breaks its link.

## Properties

Posts use `type: leahpri-post` and these properties, in this order: `type`, `title`, `description`, `form`, `status`, `tags`, `created`, `modified`, `published`, `aliases`, `related`, `sources`, `slug`.

- `description` is in my own words, taken from the piece. It shows in link previews and search results.
- `status` is `posted` for anything in `content/`. Drafts don't go in this repo, which is public.
- Dates are `YYYY-MM-DD`. `modified` is for meaningful revisions, not typo fixes.
- Tags are lowercase with hyphens. Claude suggests them when a post is published, and I can change them before it's committed. Reuse existing tags, and add a new one only when a second post would use it.
- Lists have one item per line.
- `related` lists other posts, and "See also" at the end shows the same ones. Leave out "See also" if there are none.

Other pages (home, About, category pages) use `type: page` and need a `title` and `description`.

## Post lists

- New (homepage) and the category pages fill themselves in from post properties. Don't edit them to add a post.
- New shows the latest 10 in two columns of five. Category pages do the same, then list older posts underneath in one long list. All lists run newest to oldest.
- The RSS feed has posts only. That's a small change to Quartz's own code (`postsOnly` in `quartz/plugins/builtins/contentIndex.ts`), so check it after updating Quartz.
- Any list of posts shows the publication date after the link in small italics, like _Dec 26, 2026_.

## Homepage

The order is: intro, Start here, New, Categories, Find me elsewhere, Friends. "Find me elsewhere" is kept on the About page (`me.md`), and the homepage shows a copy, so edit it there. Every page has the same header and no left pane: my name (home), then Me, Writing, Friends, Links and Substack, then search and dark mode. The links are plain words: a glowing neon line appears under one when you hover, and stays under the section you're in. The links are a list in `quartz/components/SiteHeader.tsx`. Links shows up once `content/links.md` exists. Writing (`writing.md`) lists every post by category; add Reviews to it when the first review is published. Graph view and the Explorer are off.

## Links and embeds

- Link to other pages by file name, with the title as the text: `[[on-sleeping-well|On sleeping well]]`.
- Embed a post from X with `![](https://x.com/name/status/123)`, with nothing after the number.
- Citations (`[@key]`) need an entry in `bibliography.bib`. The reference list makes itself at the end of the post, with its heading and links (`quartz/plugins/referenceList.ts`), so don't type one.
- Hovering over a citation or a footnote number opens a small box with the source or note (`quartz/components/SourceBox.tsx`). Links to pages don't open anything (`enablePopovers` is off).

## Publishing

Posts are written and edited in Obsidian, never in `content/`. The publish script remakes the site copy each time, so edits made here would be lost. Pages (`type: page`) are edited here.

1. Run `node scripts/publish.mjs "Post title"`. It takes out template comments and the "Field Note - " in the title, points links at site pages, builds "See also" from `related`, and fills in `status`, `published`, `slug` and `words` (the word count) in the Obsidian note. If anything breaks the rules above, it lists the problems and changes nothing.
2. Look over the change, commit, and push `v5`. The site updates in about two minutes.
3. Run `node scripts/deployed.mjs`. It waits for the update, then checks that every page loads.

- `--all` updates every post marked `posted`.
- `--revised` also sets `modified` to today, for a meaningful revision.
- `--dry-run` says what would happen and changes nothing.

Pushing runs `scripts/check-posts.mjs` and a test build first, and stops if either finds a problem. Both use a clean copy of what was committed, so a forgotten file is caught.

To look at a page before publishing, `node scripts/shot.mjs page-name` makes one image of it in dark and light mode. Add `--crop "blockquote"` for one part, or `--mobile`.

Ideas, drafts and what's been published are tracked in Obsidian, not here.

## Setting up a new computer

- `git config core.hooksPath .githooks` turns on the check before each push.
- `git config site.vault "/path/to/the/posts/folder"` tells the publish script where the posts are.

## Caching

`content/_headers` lets browsers keep scripts and styles for five minutes. Not longer: right after a push, some files are briefly "not found", and browsers remember that for just as long.

## Colors

Dark gray background (not near-black, so white text isn't harsh), soft white text, pink-lilac links, and one neon violet-pink. No yellow or orange. The light mode uses darker versions of the same colors.

- The colors are in `quartz.config.yaml` under `theme.colors`. `tertiary` is the neon.
- Keep the neon rare: the halo around my name, the section you're in, footnote numbers, the glowing line beside quotes, the thin line around callouts, and the glow around links.
- Links have lilac text with 10% of the neon mixed in (`secondary`), no underline, and the same halo as my name: 10% normally, 30% when you hover. Set in `quartz/styles/custom.scss`.
- People who ask their device for more contrast get underlines instead of the glow.
- Lilac only means "you can click this". Quiet details use `gray`; lines and borders use `lightgray`. The line beside quotes is solid neon with a strong glow, much brighter than links. Quotes in a list have the same space below as above.
- Epigraphs (`> [!epigraph]`) look like other quotes. Pull quotes have the same line with larger, lighter text: `> [!pull]` is full width, and `> [!pull|side]` sits to the right of the text (on a phone, both are full width).
- Callouts (`> [!note] Title`) have a thin line around them with the title set into the top edge, no icon and no fill. The line is 75% neon and 25% link color, with a faint glow. Every type of callout looks the same.
- Everyone sees dark mode first, whatever their device uses, and the button switches (`quartz/components/DarkByDefault.tsx`).
