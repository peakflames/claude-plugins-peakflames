# Purposes and prompts

## Purposes

Each has a `--preset` that sets the shape and the finished size.

| Preset | The image's job | How to approach it |
|---|---|---|
| `youtube-thumbnail` | Make the right viewer curious, and keep the promise the video makes | One subject, strong contrast, at most about four words, readable at 168 px wide. Misleading thumbnails break YouTube's policy. Finished at 2560×1440; YouTube recommends 3840×2160, which `--resolution 4K --aspect 16:9` with no preset covers at about twice the price |
| `article-lead` | Show what the article is about | A real screenshot or photo first. Little or no text. Also used in link previews, so the subject must survive a crop |
| `in-article` | Explain or anchor one point | Generate scenes and concepts only. A diagram or screenshot is better for how something works |
| `social-card` | Make the link recognisable at small size | One subject. A headline of a few words is fine. 1200×630 suits LinkedIn and Facebook; keep everything important away from the top and bottom edges, which are trimmed |
| `video-backdrop` | Set a mood behind text | Calm, no words, plain space where the text will sit. The words are added by the video, not here |
| `cutout` | One object a video plate can move | Transparent, the whole object in frame. Don't say "sticker": it adds a white border. An object laid over a photo looks pasted on; generate it inside the scene unless it has a reason to move |
| `product-scene` | Show a real product or logo in a believable place | The real product image as a reference |

No preset fits? Pass `--aspect` and `--resolution`.

## The look

**Realistic by default:** natural, believable photography with restrained colour. Use illustration only
when the user asks for it or the brand calls for it. Aim for a picture nobody would call AI-made: heavy
saturation, gloss, glowing effects, floating symbols, robots, holograms and brains made of circuits all
give it away. Show the idea with real people, places and objects.

Good ideas are concrete and a little unexpected: an empty chair in front of a camera says "a video
without you in it" better than a glowing play button does. Test an idea by asking what someone would
think it is about with no title beside it.

## The recipe

Write plain sentences in this order, leaving out what doesn't apply:

1. **What it is:** "An editorial photograph for the top of a magazine article."
2. **Subject and action:** who or what, doing what. One clear subject.
3. **Setting,** with a few real details.
4. **Framing:** a lens or distance, the angle, where the subject sits.
5. **Light:** its source, direction and time of day.
6. **Materials and colour:** real, slightly imperfect textures. Give brand colours as HEX and say what
   each one is for.
7. **Empty space:** where it is and what is in it ("the left third is plain dark wall").
8. **Exact words,** if any (below).
9. **What to leave out.**

End a photograph with: "Natural, believable colour with restrained saturation and real, slightly imperfect
textures. Avoid: airbrushed skin, HDR, CGI sheen, glossy surfaces, stock-photo posing."

End an image without words with: "No lettering, numbers, signs, logos, brand names or watermarks anywhere
in the image." The model still invents badges on things that usually carry one (cameras, laptops, cars,
shoes, tools). Leave those out of the scene, turn them away, or check them closely.

**Words in the image.** Quote them, say where they go and how they look, and say they appear once: `The
headline "WHO CHECKED IT?" once, in very large heavy white sans-serif capitals on the left. Only these
words, no other text, logos or graphics.` Keep to a few words. Text in a video plate stays in HTML.

**References.** Number each one, in the order of the `--ref` flags, and say what it is for and what not to
copy: "Image 1 is the logo: print it on the mug without changing its shape. Image 2 is for the light and
colour only: do not copy its subject." A reference's colours beat colour words, so make them agree.
A logo inside a scene picks up the scene's light. When exact brand colour matters, leave space and place
the real logo afterwards. The script takes JPEG, PNG and WebP, so an SVG logo needs exporting first.

**A set with one look.** Get one image approved, then pass it as the style reference for the rest.

**Facts.** The model can't look anything up. Names, dates and numbers come from the user.

## Edits

One target per edit: "Change only the tip of the pencil so its lead is red, matching the tick marks. Keep
the hands, the clipboard, the headline and the background unchanged. Change nothing else." Naming several
small things at once often changes nothing and is still charged.

## Example

Goal: the lead image for an article introducing a tool that makes videos without a presenter, for
developers who don't want to be on camera. The one thing to take away: a finished video without you in it.

> An editorial photograph for the top of a magazine article. A small home studio set up to film someone: a
> microphone on a boom arm and one soft light, both aimed at a simple wooden chair that is empty. A cardigan
> hangs over the back of the chair, as if the person has just left. Plain plaster wall, afternoon window
> light from the left, 35mm lens at eye level, the empty chair is the clear subject just right of centre.
> Natural, believable colour with restrained saturation and real, slightly imperfect textures. Avoid: HDR,
> CGI sheen, glossy surfaces, stock-photo posing. No lettering, numbers, signs, logos, brand names or
> watermarks anywhere in the image.
