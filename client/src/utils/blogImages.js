// src/utils/blogImages.js

export const BLOG_COVER_IMAGES = {
  'the-soundtrack-of-our-childhood':  '/assets/images/blog/The Soundtrack of Our Childhood.png',
  'gali-cricket-and-golden-evenings': '/assets/images/blog/Gali Cricket and Golden Evenings.png',
  'the-magic-of-gola-walas':          '/assets/images/blog/The Magic of Gola Walas.png',
  'those-long-calls-from-red-booths': '/assets/images/blog/Those Long Calls from Red Booths.png',
  'summer-vacations-at-nanis-house':  '/assets/images/blog/Summer Vacations at Nanis House.png',
  'the-corner-chai-stall-chronicles': '/assets/images/blog/The Corner Chai Stall Chronicles.png',
  'letters-we-never-sent':            '/assets/images/blog/Letters We Never Sent.png',
  'what-the-monsoons-taught-us':      '/assets/images/blog/What the Monsoons Taught Us.png',
  'the-old-photo-album':              '/assets/images/blog/The Old Photo Album.png',
  'doordarshan-sundays':              '/assets/images/blog/Doordarshan Sundays.png',
  'the-cycle-repairwala':             '/assets/images/blog/The Cycle Repairwala.png',
  'notebooks-and-ink-stains':         '/assets/images/blog/Notebooks and Ink Stains.png',
};

export const BLOG_HERO_IMAGES = {
  desktop: '/assets/images/blog-desktop.png',
  mobile:  '/assets/images/blog-mobile.png',
  alt:     'Stories from Yesteryear — Retro Poshak blog hero',
};

// NEUTRAL fallback — inline SVG, no file needed, unmistakably a placeholder.
export const BLOG_IMAGE_FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#FCFAF5"/>
      <text x="400" y="300" font-family="Georgia,serif" font-size="42"
        fill="#1A1715" opacity="0.25" text-anchor="middle"
        dominant-baseline="middle">Retro Poshak</text>
    </svg>`
  );

export function encodeImagePath(path) {
  if (!path) return '';
  if (path.startsWith('data:')) return path;           // pass data URIs through
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return encodeURI(path);
  }
  const withSlash = path.startsWith('/') ? path : `/${path}`;
  return encodeURI(withSlash);
}

export function resolveCoverImage(post) {
  if (!post) return BLOG_IMAGE_FALLBACK;

  // 1. Prefer API field IF it looks like a real image extension
  if (
    typeof post.coverImage === 'string' &&
    /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(post.coverImage)
  ) {
    return post.coverImage;
  }

  // 2. Registry by slug
  if (post.slug && BLOG_COVER_IMAGES[post.slug]) {
    return BLOG_COVER_IMAGES[post.slug];
  }

  // 3. Neutral
  return BLOG_IMAGE_FALLBACK;
}