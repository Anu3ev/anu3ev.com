# Editing content

Open `/admin/` on the published site. Sveltia CMS **0.248.1** is pinned in the lockfile. Its JavaScript and MIT license are served from the site, without a login-time CDN request. Sveltia is pre-1.0, so upgrades require review; it is not automatically replaced with `latest`.

**Production uses Vercel Hobby.** Changes reaching `master` automatically build and deploy to [anu3ev.com](https://anu3ev.com/). Articles/projects use an editorial workflow. Drafts stay outside the public export; publication follows a successful build and is not immediate. [Deployment guide](deployment.md).

## First sign-in

1. Create a GitHub **fine-grained personal access token** for `Anu3ev/anu3ev.com` only.
2. Grant repository **Contents — Read and write** and **Pull requests — Read and write**. GitHub adds Metadata read automatically. PR access supports the editorial workflow.
3. In the CMS, select **Sign In Using Access Token** and enter it in the login form.

The token remains in this browser's localStorage, not source or generated files. Use a trusted device and sign out on shared devices. GitHub enforces access permissions; there is no shared admin password. OAuth is disabled because this login method does not need an OAuth server.

## Articles

The **Articles** collection combines English and Russian in one entry, saved to `content/en/posts/:slug.md` and `content/ru/posts/:slug.md`. Locale is filled automatically; slug, publication date and published state are shared.

Complete both versions of title, description, body, cover alt text, category, tags and reading time. Prefer WebP covers under 200 KB at 1200×630. Use H2/H3 in body copy; the page creates H1. Put HTML examples inside fenced code blocks.

New entries default to `published: false`. Saving creates an editorial PR; after review and enabling publication, both translations publish together. Do not change an existing public slug without a separate redirect.

A future date is not a timer. Entries are excluded until that date in **Asia/Tbilisi**, then appear after the next successful build. A static site cannot publish them without another build.

## Projects

The **Projects** collection includes case copy, category, role, period, stack, cover/alt, ordering and featured status. Home shows the first published featured project by `order`.

Every published case has a social card in `public/images/og/work/<locale>/<slug>.png`: the site mark, the case label and title, the author and the cover. Run `pnpm case-cards` after adding a case or changing a case title or cover, and commit the cards. The build fails while a published case has no card, so a new case from the CMS needs this step before it can publish. A changed title or cover does not fail the build: the old card stays until the script runs again.

Optional `repository` and `demo` fields must contain real public HTTPS URLs. A demo link does not embed a heavy editor in the page. The commercial Vue editor and open-source FabricJS library remain separate cases.

## Profile

Under **Site settings → Profile and contacts**, edit English/Russian names, photo, email, social links, location, availability, headline and bio. Prefer a square WebP portrait at 600×600 under 200 KB. About, author attribution and metadata use the same profile and photo.

## Positioning title

The title lives only in **Profile** (`content/settings/profile.json`), in four forms: `headline_en`, `headline_ru`, `headline_sentence_en` for the middle of an English sentence, and `headline_genitive_ru` for the Russian genitive. To change it:

1. Edit the four fields. The page titles, descriptions, experience section, footer, structured data, RSS and `llms.txt` follow on the next build.
2. Run `pnpm social-image` and commit the new card from `public/images/og/`. The build fails until it exists. The file is named after the title, so link previews get a new URL.
3. Update the first line of `README.md`, and the CVs in their own source. A unit test fails while the README is out of date.

In page copy, write the title as a placeholder such as `{{headline_en}}`, never as text. An unknown placeholder fails the build.

## Typography

Sizes, line heights, tracking and weights live in one block of `app/assets/css/main.css`, and a unit test rejects anything else. In cases and articles, write curly apostrophes (’) outside code; the content check rejects straight ones.

A new article diagram with text needs Inter inside the file, because an image cannot use the page fonts: run `pnpm diagram-fonts` and commit the result.

## Page copy and career history

Open **Site settings → Page copy and career history**, then English or Russian. Collapsed groups correspond to pages; values live in `content/settings/pages.json`.

| Group | Editable content |
| --- | --- |
| Home | SEO title and pinned note |
| About | Heading, introduction, biography, tools, career and principles |
| Portfolio / Blog | Listing headings and introductions |
| Contacts | Introduction, email note and working arrangements |
| Collaboration / Contact callout | Invitations to collaborate and shared contact copy |
| Privacy | Updated date, hosting, correspondence and browser storage |

Career entries need company, role, description and `YYYY-MM` months. A blank end means a current position; reversed periods fail validation. Dates render automatically. Update factual changes in both locales. Headings allow 4–120 characters, body text 20–1600. These fields are plain text; use Markdown articles/cases for formatted long-form material.

Settings use simple commits to master; cases/articles use the editorial workflow. Content is validated before build, but mandatory branch protection is not configured. Navigation labels, layout and program behavior remain reviewed source changes.

Manual Markdown uses ordinary YAML frontmatter between `---` lines. Quoted/unquoted ISO dates, BOM and CRLF are supported. Executable tagged frontmatter is rejected before parsing. Internal page links end with `/`, for example `/ru/work/image-editor/`; image and RSS file URLs do not.

## Quizzes

Quizzes are edited in the repository, not in the CMS. Each quiz is one JSON file in `content/quizzes/`, with both languages in it; `shared/quiz/schema.ts` describes the format and `shared/quiz/registry.ts` lists the published files. `/quizzes/` shows one tile per quiz, and `/quizzes/<slug>/` runs it.

To add or change a question:

1. Write it in `content/quizzes/<slug>.json`: an `id` in kebab-case, a `level` (`junior`, `middle`, `senior`), `topics` from the quiz's list, the complete code, 2 to 4 options with exactly one `"correct": true`, a `why` for each option, an `explanation`, at least one docs link and `verifiedWith` with the installed versions. Texts need `en` and `ru`; inline code goes in backticks.
2. Add its answer test, `tests/quiz/<slug>/<id>.test.ts`. The helpers in `tests/quiz/support/question-files.ts` write the question's code from the JSON into a git-ignored folder, so the test runs exactly what the page shows.
3. Run `pnpm check:content` and `pnpm test:quiz`. `pnpm check` fails when a question has no test or names a library version that is not installed. CI runs `pnpm test:quiz` as its own step; the Vercel build does not repeat it.

A new quiz topic is one more JSON file plus its line in the registry. Work in progress can wait in `content/quizzes/.parts/<slug>/` (git-ignored): the answer-test helpers read those parts too, so they can be tested before they are merged into the quiz file.

## Publication checks

Nuxt Content and `pnpm check:content` share schemas for URLs/slugs, real dates, existing images, complete copy, no second H1, active HTML or unsafe link schemes. Every published document needs its published translated counterpart. Drafts/future entries are excluded **before** the public SQLite database is generated, not merely hidden from a listing.

The same Markdown/JSON can be edited directly in GitHub. Do not add tokens or entire private notes to content.

## Verified scope

The login form, native i18n configuration, self-hosted bundle, absence of configuration warnings and draft exclusion from the actual database/export were verified. An authenticated write using the owner's personal GitHub token was not performed; no token was requested or extracted. The owner performs that first sign-in.
