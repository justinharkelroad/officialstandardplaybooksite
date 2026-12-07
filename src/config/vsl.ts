import type { VslVideo } from '@/components/vsl/VslPlayer';

/*
 * VSL videos for the funnel.
 *
 * PLACEHOLDERS (real videos expected Nov 15-20). Each video below plays a
 * local clip through `src` with made-up chapter times so the funnel can be
 * tested now. To go live with a real video:
 *   1. Set `vimeoId` to the numeric Vimeo id.
 *   2. Delete `src`, `captionsSrc` and `poster` (Vimeo supplies its own).
 *   3. Replace the chapter start times and `revealAt` with the real ones.
 * Nothing else in the code changes.
 *
 * Vimeo settings for each real video: hide Vimeo's controls and branding
 * (needs a paid plan), allow embedding on standardplaybook.com, and upload
 * captions as a text track so the CC button appears.
 */

const MILESTONES = [25, 35, 50, 75, 100];

export const VSL_VIDEOS = {
  'sp-main': {
    id: 'sp-main',
    vimeoId: 'PLACEHOLDER_SP_MAIN',
    // Final cut v2 (2026-11-13): the nine numbered "N. ... - 4K.mov" clips
    // joined in Justin's order, each trimmed where it cuts to its black
    // STANDARD end card (the last clip keeps it), 1080p, -16 LUFS, 8:02.
    // v3 (2026-11-14): Justin moved "Make the choice" (clip 7) to the end,
    // after 8 and 9, so it closes on "Make the choice, get out of here." 8:02.
    // v1 repeated chapter 1's audio under every later chapter; v2 is checked
    // by transcribing each chapter's first and last seconds.
    // Hosted on Cloudflare R2 (bucket `standard-media`) because it is over the
    // 25 MiB Pages file limit; its host must stay in media-src in
    // public/_headers. Captions are burned in, so no captionsSrc.
    // New cut = new filename (the file is served immutable).
    src: 'https://media.standardplaybook.com/vsl/standard-vsl-2026-11-14-v3.mp4',
    poster: '/video/standard-vsl-poster.jpg',
    // Starts are the measured seams of the joined file (seconds). revealAt is
    // "The pricing for everything we have is going to show up underneath."
    // Order: clips 1-6, 8, 9, then 7 (Justin, 2026-11-14).
    chapters: [
      { title: 'Who this is for', start: 0 },
      { title: 'Why consistency breaks', start: 29.2 },
      { title: "It's a standard problem", start: 62.7 },
      { title: 'Who I am', start: 106.2 },
      { title: 'How Standard works', start: 167.2 },
      { title: 'Inside the room', start: 240.5 },
      { title: 'The guarantee', start: 312.9 },
      { title: "Which one's for you", start: 345.4 },
      { title: 'Make the choice', start: 404.5 },
    ],
    revealAt: 96,
    milestones: MILESTONES,
  },
  'sp-precall': {
    id: 'sp-precall',
    // Real pre-call video ("Are you a fit for Standard?", Vimeo 1190956500),
    // self-hosted because Vimeo embeds 401 for this account. Captions are
    // burned in, so no captionsSrc. Neither page using it (/prep, /booked)
    // acts on revealAt, so it sits at the end. (Justin, 2026-11-12)
    vimeoId: '1190956500',
    src: '/video/standard-fit-precall.mp4',
    poster: '/video/standard-fit-precall-poster.jpg',
    chapters: [{ title: 'Are you a fit for Standard?', start: 0 }],
    revealAt: 81,
    milestones: MILESTONES,
  },
  // The three /prep videos for a booked fit call (Justin's Dec 7 video: watch the intro, then the
  // coaching or the Agency Brain video). Their own ids keep their resume point and milestones apart
  // from the same footage elsewhere, and /prep reports each one to Agency Brain (prepWatch.ts).
  'prep-intro': {
    id: 'prep-intro',
    // "Watch the Video" (Justin, 2026-12-07), 1:12, re-encoded to 720p to fit Pages' 25 MiB limit.
    vimeoId: 'NONE',
    src: '/video/fit-call-intro.mp4',
    poster: '/video/fit-call-intro-poster.jpg',
    chapters: [{ title: 'Start here', start: 0 }],
    revealAt: 9999,
    milestones: MILESTONES,
  },
  'prep-coaching': {
    id: 'prep-coaching',
    // The homepage video (sp-main), as the coaching video (Mary, 2026-12-07).
    vimeoId: 'NONE',
    src: 'https://media.standardplaybook.com/vsl/standard-vsl-2026-11-14-v3.mp4',
    poster: '/video/standard-vsl-poster.jpg',
    chapters: [
      { title: 'Who this is for', start: 0 },
      { title: 'Why consistency breaks', start: 29.2 },
      { title: "It's a standard problem", start: 62.7 },
      { title: 'Who I am', start: 106.2 },
      { title: 'How Standard works', start: 167.2 },
      { title: 'Inside the room', start: 240.5 },
      { title: 'The guarantee', start: 312.9 },
      { title: "Which one's for you", start: 345.4 },
      { title: 'Make the choice', start: 404.5 },
    ],
    revealAt: 9999,
    milestones: MILESTONES,
  },
  'prep-agency-brain': {
    id: 'prep-agency-brain',
    // The three Agency Brain demo clips from /start (DEMO_CLIPS), joined in that order, 1:29.
    vimeoId: 'NONE',
    src: '/video/agency-brain-tour.mp4',
    poster: '/video/agency-brain-call-scoring-poster.jpg',
    chapters: [
      { title: 'A scored sales call', start: 0 },
      { title: 'Live Call Coach, live', start: 24.5 },
      { title: 'A weekly scorecard', start: 54.5 },
    ],
    revealAt: 9999,
    milestones: MILESTONES,
  },
  mirror: {
    id: 'mirror',
    vimeoId: 'PLACEHOLDER_MIRROR',
    src: '/video/standard90-hero.mp4',
    poster: '/video/standard90-hero-poster.jpg',
    captionsSrc: '/video/vsl-placeholder-captions.vtt',
    chapters: [
      { title: 'What the Mirror is', start: 0 },
      { title: 'The five pillars', start: 25 },
      { title: 'The 8-week challenge', start: 55 },
      { title: 'It pays for itself', start: 85 },
    ],
    revealAt: 85,
    milestones: MILESTONES,
  },
} satisfies Record<string, VslVideo>;

export type VslVideoId = keyof typeof VSL_VIDEOS;
