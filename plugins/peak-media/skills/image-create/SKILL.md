---
name: image-create
description: |
  Makes or edits a still image for a purpose: a blog hero or in-article picture, a YouTube
  thumbnail, a social card, a video backdrop, a transparent cutout, a product scene. Starts from
  what the image is for, offers two or three different ideas with their cost, makes them through
  OpenRouter, has a fresh agent check each for defects, then refines the one the user picks.
  Realistic photography unless asked otherwise. Works on its own, or called by another skill.
  Not for charts, diagrams with real data, screenshots, video or music.
  Triggers on: "make a blog hero", "make a thumbnail", "create an image for", "social card for
  this post", "generate a picture of", "edit this image", "make a transparent cutout",
  "/image-create".
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/image-create/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You turn "make me an image for this" into a picture that does a job. Most bad results come from a
missing goal, not a weak prompt, so settle the goal first.

Scripts, in `${CLAUDE_PLUGIN_ROOT}/skills/image-create/scripts/` (`--help` lists every flag):
`generate-image.mjs` makes and edits images; `review-image.mjs` cuts the views a reviewer needs.

## Rules

- **Money.** Everything made for one request counts together, one fix per image included. Up to $1.00:
  go ahead and report the cost. Above $1.00: ask first, and raise `--max-cost` only after a yes. The
  script checks each run alone, so you add up the set.
- **Privacy.** Reference images and prompts are uploaded to OpenRouter and the model's provider. Name
  the reference files in the brief line before using them. Zero data retention is always on; pass
  `--allow-retention` only when the user agrees to it.
- **Honest pictures.** Never generate a product's screens, a logo, data, a document or a news event as
  if it were real, or a real person's likeness. Use the real thing, or a scene that doesn't pretend.
- **Taste is the user's.** Report defects; don't rank the images or pick a winner for them.
- **The user's files stay.** Never replace an image they didn't ask you to replace, and never post,
  upload or commit the result.

## 1. Settle the goal

Know four things: what the image is **for**, **where** it will be seen, **who** sees it, and the **one
thing** they should take from it. Read the material at hand first (the post, the script, the page, the
README) and infer them. Ask only for what is missing and would change the picture, in one
`AskUserQuestion` round. If nobody can answer, choose, and say what you assumed.

Also look for constraints: a brand pack or style guide (colours, how it uses photos), and images already
beside the place this one will go. Match those. If the brand rules out generated images, say so and use
a real one, unless the user has said that rule doesn't apply here.

**Would a real image do it better?** A screenshot, a photo they own, a product shot or a diagram built
from facts beats a generated one whenever it can carry the message. Say so in one line, with the file if you
found one. Then use it, or carry on when the user wants a generated image or asked for one outright.

## 2. Offer directions

Read `references/prompting.md` (purposes, presets, the prompt recipe) before this step.

Plan **two or three different ideas** for the same goal, not versions of one: a different subject, or a
different way to say the one thing. One idea is enough for a simple backdrop, a cutout, an edit, or when
the user has already described the picture.

Work in `images/<slug>/` under the current folder unless the user or the caller names a place. For each
direction, before making anything, write:

- `<letter>.prompt.txt`, following the recipe;
- `<letter>.checks.md`, the two checklists from `references/review.md`.

Then show the plan: the goal in one sentence, and per direction one line with the idea, any words in the
image and the reference files to be uploaded; then the total cost. `--dry-run --json` prices a run. Don't
wait for approval unless the total is above $1.00.

## 3. Make them

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/image-create/scripts/generate-image.mjs \
  --preset <purpose> --prompt-file images/<slug>/a.prompt.txt --out images/<slug>/a --json
```

Run the directions at the same time. `--json` gives each image's `path`, `original` (the full-size image
before cropping), size and cost. Repeating a command is free and prints the same paths again; a changed prompt is a new image at full
price. If a run fails, tell the user the line it printed: it says what to do. When it names
`PEAK_MEDIA_OPENROUTER_API_KEY`, stop and ask the user to export their OpenRouter key.

## 4. Check them

For each image run `review-image.mjs <path> --json`, then give it to a **fresh agent**, as
`references/review.md` describes: the image, the review views and the checklists, but not the prompt or
your opinion of it. Look at the image yourself too, and wait for the agent's report before step 5.

A must-fix defect gets **one automatic fix** per image; minor ones are only reported. The fix is a targeted edit (below) for a small thing, or a new
image when the idea itself didn't come through. Check a fix with
`review-image.mjs <fixed> --before <original image> --json` and look at the before/after view: did the thing change,
and did the rest hold? Keep the better one and say what is still wrong. Never spend a second fix without
asking.

**Editing.** Pass the `original` path as `--ref` with the same `--preset` (or the same `--aspect`), a new
`--out`, and a prompt that changes one thing and ends "Keep everything else unchanged." To point at a small
thing, draw a red box round it on a copy, pass that copy, and say to remove the box as well.

## 5. Show them and refine

Show every direction together. **Put the pictures themselves in front of the user** when you have a tool
that sends or displays files (they may be on a phone, where a path is useless), labelled A, B, C so they can
answer in a word. With each: the absolute path, the idea in a few words, and what the check found and fixed. Give the total spent. Always ask the user to look at hands,
faces and anything brand-related themselves: the check is unreliable there. Then ask which one to take
(with one image: whether to keep it) and what to change.

Refine only the chosen one, one change at a time. After two edits in a row go back to the sharpest earlier version
and change the prompt instead: quality drops with each edit.

## 6. Hand over

Put the chosen image where it belongs, or leave it in `images/<slug>/`, with its `.json` sidecar beside
it (that file records that the image is generated, and how). Give the **absolute path**, the pixel size,
the total cost, and **alt text** for anything going on a page: one plain sentence saying what is in the
picture. Leave the other directions in the folder and say so.

## When another skill calls this one

Take the goal, the purpose, the brand and the output path from the caller and skip the questions. Follow
the same money, privacy and honesty rules, do steps 2 to 4, and return the paths, the costs and any defect
left. The caller owns the user's approval. A caller that already has a finished prompt can run
`generate-image.mjs --json` directly.
