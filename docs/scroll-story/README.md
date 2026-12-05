# Scroll story: source assets

Source material for the scroll-scrubbed "mess becomes the playbook" section at `/scroll-preview`
(`src/pages/ScrollStory.tsx`). The page itself only loads the WebP frames in `public/scroll/playbook`.

## Pipeline

1. **Keyframes** (ChatGPT image generation): six stills, prompts in `keyframe-prompts.md`.
   `keyframes/original` is what came out; `keyframes/normalized` is the set used for video
   (exact `#f4f2ee` background, book the same size in KF5 and KF6, subject centered).
   Regenerate the normalized set with `bun scripts/scroll-story/normalize-keyframes.ts <dir with KF1..6.png>`.
2. **Clips** (Higgsfield, Kling 4.0, Frames mode, 5 s, 1080p): `clips/clipN.mp4` runs from keyframe N to N+1.
   `clip3_try1.mp4` is the rejected first attempt at clip 3. KF4 was redrawn as one hardcover with its front cover open (`keyframes/original/KF4_v1_loose_boards.png` is the rejected first version, which read as loose boards with an exposed-stitch spine), and clips 3 and 4 were regenerated from it. The audio tracks are model-generated and unused.
3. **Frames**: `bash scripts/scroll-story/build-frames.sh` samples 151 frames, matches the page color,
   removes the soft glow the video model adds around the subject, and writes desktop (1600px) and
   mobile (960px) WebP sets.

## Motion prompt (all clips)

Smooth continuous transformation from the first frame to the last frame. Locked-off camera, no camera
movement, no cuts, no zoom. The flat off-white background stays perfectly unchanged. Slow, physically
plausible motion, paper moves as if weightless. No text, no hands, no people, no new objects.

Per-clip lines:

1. The pile of crumpled paper and blue sticky notes lifts gently off the surface, each sheet slowly uncrumpling as it rises into a loose floating cloud.
2. The floating sheets finish flattening and drift into a neat vertical floating stack with even gaps, the blue sticky notes sliding to the right edges as tabs.
3. The floating sheets press together into one tight block of pages that slowly rotates upright, the blue sticky notes becoming small blue tabs along its outer edge. The outermost sheets thicken and darken into a matte black cloth hardcover that wraps the back and spine of the block, with the front cover left swung open like a door. A blue ribbon slides out from the bottom of the pages. Everything forms from the stack itself: nothing enters from outside the frame, nothing appears from nowhere. It is one ordinary hardcover book, with no visible thread or stitching.
4. The open front cover of the black hardcover book swings smoothly shut on its spine hinge, like a door closing, covering the white pages and the blue tabs. The book stays one solid object the whole time, the same size and in the same place, floating, with the blue ribbon trailing below. Nothing else changes.
5. The floating closed black book rotates to face the camera square-on and settles gently down onto the surface, standing upright, the blue ribbon coming to rest.

## Swapping art

Replace a clip, rerun the build script. If the frame count, size, or file type changes, update `FRAMES`
at the top of `src/pages/ScrollStory.tsx`.
