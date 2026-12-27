# Checking an image

A fresh agent finds defects the author misses. It is good at that and poor at taste, so it lists problems
and never ranks images. It is also unreliable on hands, faces and brand accuracy: ask the user to look at
those.

## The checklists

Write them from the brief, before making the image, as questions answered yes, no or can't tell.

**Is it there?** One question per thing asked for: the subject, what it is doing, how many, where it sits,
the light, each exact word and its spelling, the empty space. End with: *With no title beside it, what would
someone think this picture is about?*

**Is anything there that shouldn't be?** Always ask about:

- logos, badges or brand-like marks on any object;
- letters, numbers or signs nobody asked for, garbled ones included;
- extra, floating, merged or half-formed objects;
- wrong hands, fingers, limbs, faces or eyes;
- things that couldn't work: impossible shadows, reflections, perspective or joins;
- a subject cut off by the edge, or a border or halo round a cutout;
- colours that have drifted from the brief, or a glossy, oversaturated, computer-made look.

**Does it do its job at real size?** Ask about the small view for a thumbnail or card; about the space for
words in a backdrop; about both backgrounds for a cutout.

## The agent

Run `review-image.mjs <image> --json` first. Give one fresh agent per image this, filled in, and nothing
else: no prompt, no idea of what you hoped for, no opinion.

```text
Check one image for defects. Read these files with the Read tool:
- the whole image: <path>
- full-size tiles, row by row: <tiles>
- as small as people will see it: <small>
- <on-light and on-dark views, for a transparent image>
Read every tile: small defects don't show in the whole image. Then answer each question below with yes, no
or can't tell, and say what you saw and where.
<both checklists>
Finish with a list of defects, worst first, each marked "must fix" (a reader would notice, or it makes the
image wrong) or "minor". Write "none" if there are none. Don't suggest improvements, don't judge taste and
don't change any file.
```

## Acting on it

- Look at the tile yourself before spending on a fix: the agent also reports things that aren't there.
- Fix the worst "must fix" defect. One fix, one target. Tell the user about the rest.
- Judge a fix from the before/after view. "Changed: nothing visible" means the edit didn't happen, and it
  was still charged. If something else moved too, keep the earlier image.
