# Jerry Hance Su — personal website

Source for [jerryhancesu.github.io](https://jerryhancesu.github.io), the personal website of Jerry Hance Su, a Ph.D. candidate at Stanford University working on AI for science. The page is deliberately short: a header with every contact link, a two-paragraph introduction, publications, experience, and education. Talks, teaching, and awards stay in the CV.

Built with Next.js 15, React 19, TypeScript, and Tailwind CSS 4, and exported as a static site. Every push to `main` builds the site and publishes it to GitHub Pages through [the deploy workflow](.github/workflows/deploy.yml).

## Run locally

Use Node.js 22 (see `.nvmrc`).

```sh
npm ci
npm run dev     # http://localhost:3000
npm run check   # type and content checks; needs Poppler's pdftotext
npm run build   # static export in out/
```

## Edit the site

| What                                                                 | Where                                                     |
| -------------------------------------------------------------------- | --------------------------------------------------------- |
| Profile, links, About, advisors, publications, experience, education | `src/data/profile.ts`                                     |
| Animations beside first-author papers                                | `src/lib/paper-animations.ts`                             |
| Page structure                                                       | `src/app/page.tsx`                                        |
| Typography, layout, colors                                           | `src/app/globals.css`                                     |
| Publication list, sections, theme switch                             | `src/components/`                                         |
| Search and social metadata                                           | `src/app/layout.tsx`, `src/app/social-card.png/route.tsx` |
| Site address (for a custom domain, set `NEXT_PUBLIC_SITE_URL`)       | `src/lib/site-url.ts`                                     |

In the About paragraphs, `**double asterisks**` mark a phrase to emphasize. Every paper lists all of its authors in published order, and `authorName` ("Hance Su") is shown in bold.

**Paper PDFs.** Only first-author papers get one. Put the file in `public/papers/` and set `pdf` on that paper in `src/data/profile.ts`. The content check fails if a file in `public/` is not linked from the profile.

**CV.** The private originals, `cv/cv.tex` and `cv/cv.pdf`, include a phone number and are never committed. After rebuilding `cv/cv.pdf`, run `npm run cv:sync` (needs Python with PyMuPDF). It writes `public/jerry-hance-su-cv.pdf` without the phone number, and the content check confirms it matches the original otherwise.

## Credits

The design started from [Jiangyue Zheng’s personal website](https://github.com/janryjiangyuezheng/personal-website), which is based on [Nim by Ibelick](https://github.com/ibelick/nim) with inspiration from [Motion-Primitives](https://motion-primitives.com/). This site keeps its theme choices, with its own layout. Fonts are Geist Sans and Geist Mono, self-hosted from npm, so builds do not fetch Google Fonts.
