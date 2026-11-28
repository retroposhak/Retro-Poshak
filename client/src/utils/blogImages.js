// src/utils/blogImages.js
// Central registry of premium, brand-supplied images for blog stories.
// Each key is the post slug; value is the cover image path.
// Swap paths here as brand assets are finalized — the UI reads from this map.

export const BLOG_COVER_IMAGES = {
  'doston-ki-baithak':        '/assets/images/blog/doston-ki-baithak-cover.jpeg',
  'woh-gaane-woh-din':        '/assets/images/blog/woh-gaane-woh-din-cover.jpeg',
  'gali-cricket':             '/assets/images/blog/gali-cricket-cover.jpeg',
  'school-ka-vosafar':        '/assets/images/blog/school-ka-vosafar-cover.jpeg',
  'chai-tapri-tales':         '/assets/images/blog/chai-tapri-tales-cover.jpeg',
  'vintage-radio-ke-gaane':   '/assets/images/blog/vintage-radio-cover.jpeg',
  'summer-chhuttiyon-ki-yaad': '/assets/images/blog/summer-chhuttiyan-cover.jpeg',
  'cycle-ki-ghanti':          '/assets/images/blog/cycle-ki-ghanti-cover.jpeg',
  'purani-photo-album':       '/assets/images/blog/purani-photo-album-cover.jpeg',
  'nukkad-ki-baithak':        '/assets/images/blog/nukkad-ki-baithak-cover.jpeg',
  // Add new story → slug mapping here when new stories are published.
};

// Ordered list used by the hero polaroids — brand-supplied decorative shots.
export const BLOG_HERO_POLAROIDS = [
  {
    src: '/assets/images/blog/hero-polaroid-1.jpeg',
    alt: 'Gali cricket — childhood memories',
  },
  {
    src: '/assets/images/blog/hero-polaroid-2.jpeg',
    alt: 'School ka vosafar — nostalgia',
  },
];

// Neutral fallback if an image fails to load (keeps grid layout stable).
export const BLOG_IMAGE_FALLBACK = '/assets/images/blog/fallback-cover.jpeg';

/**
 * Resolve a cover image for a post.
 * Priority: post.coverImage (from CMS) → registry by slug → neutral fallback.
 */
export function resolveCoverImage(post) {
  if (!post) return BLOG_IMAGE_FALLBACK;
  if (post.coverImage) return post.coverImage;
  if (post.slug && BLOG_COVER_IMAGES[post.slug]) {
    return BLOG_COVER_IMAGES[post.slug];
  }
  return BLOG_IMAGE_FALLBACK;
}