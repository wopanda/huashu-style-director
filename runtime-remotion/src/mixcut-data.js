export const mixcutDefaults = {
  fps: 30,
  width: 1080,
  height: 1920,
  imageDurationFrames: 60,
  transitionFrames: 10,
  titleDurationFrames: 60,
  outroDurationFrames: 30,
  zoomRange: [1, 1.08],
  styleTokens: {
    palette: {
      bg: '#05070b',
      text: '#f8fafc',
      muted: 'rgba(248,250,252,0.7)',
      eyebrow: 'rgba(255,241,225,0.84)',
      accent: '#f3b27a',
      accentSoft: '#ffe5cb',
      captionPanel: 'rgba(8,12,18,0.34)',
      titleOverlayTop: 'rgba(5,7,11,0.24)',
      titleOverlayBottom: 'rgba(5,7,11,0.82)',
      imageOverlayFocus: 'linear-gradient(180deg, rgba(5,7,11,0.12) 0%, rgba(5,7,11,0.18) 30%, rgba(5,7,11,0.74) 100%)',
      imageOverlayGallery: 'linear-gradient(180deg, rgba(5,7,11,0.10) 0%, rgba(5,7,11,0.04) 40%, rgba(5,7,11,0.48) 100%)',
      outroBg: 'linear-gradient(180deg, rgba(13,17,25,0.98) 0%, rgba(5,7,11,1) 100%)',
      coverNotePanel: 'linear-gradient(180deg, rgba(10,14,20,0.52) 0%, rgba(10,14,20,0.34) 100%)',
    },
    title: {
      eyebrow: 'FIRST BIRTHDAY · FAMILY FILM',
      weight: 900,
      letterSpacing: '0.16em',
      size: 80,
      coverNoteSize: 28,
    },
    caption: {
      textSize: 34,
      weight: 800,
      radius: 24,
      paddingX: 24,
      paddingY: 18,
    },
    outro: {
      eyebrow: 'ONE YEAR MEMORY',
      titleSize: 52,
      bodySize: 24,
      bodyText: '这一岁的温柔、热闹与陪伴，都被我们安静收进这份成长纪念。',
    },
    motion: {
      titleZoomBase: 1.05,
      titleZoomPop: 0.02,
      galleryZoom: [1, 1.06],
      focusZoom: [1.02, 1.11],
    },
    timing: {
      imageDurationFrames: 60,
      focusExtraFrames: 20,
      oddImageTrimFrames: 4,
      transitionFrames: 10,
      titleDurationFrames: 60,
      outroDurationFrames: 30,
    },
  },
};

const normalizePath = (value = '') => String(value).replace(/^\/+/, '').replace(/\\/g, '/');

export const sortImagesByName = (images = []) => {
  return [...images].sort((a, b) => String(a.fileName || '').localeCompare(String(b.fileName || ''), 'en', {numeric: true}));
};

export const buildMixcutData = (input = {}) => {
  const styleTokens = {
    ...mixcutDefaults.styleTokens,
    ...(input.styleTokens || {}),
    palette: {
      ...mixcutDefaults.styleTokens.palette,
      ...(input.styleTokens?.palette || {}),
    },
    title: {
      ...mixcutDefaults.styleTokens.title,
      ...(input.styleTokens?.title || {}),
    },
    caption: {
      ...mixcutDefaults.styleTokens.caption,
      ...(input.styleTokens?.caption || {}),
    },
    outro: {
      ...mixcutDefaults.styleTokens.outro,
      ...(input.styleTokens?.outro || {}),
    },
    motion: {
      ...mixcutDefaults.styleTokens.motion,
      ...(input.styleTokens?.motion || {}),
    },
    timing: {
      ...mixcutDefaults.styleTokens.timing,
      ...(input.styleTokens?.timing || {}),
    },
  };

  const fps = Number(input.fps || mixcutDefaults.fps);
  const width = Number(input.width || mixcutDefaults.width);
  const height = Number(input.height || mixcutDefaults.height);
  const imageDurationFrames = Number(input.imageDurationFrames || styleTokens.timing.imageDurationFrames || mixcutDefaults.imageDurationFrames);
  const transitionFrames = Number(input.transitionFrames || styleTokens.timing.transitionFrames || mixcutDefaults.transitionFrames);
  const titleDurationFrames = Number(input.titleDurationFrames ?? styleTokens.timing.titleDurationFrames ?? mixcutDefaults.titleDurationFrames);
  const outroDurationFrames = Number(input.outroDurationFrames ?? styleTokens.timing.outroDurationFrames ?? mixcutDefaults.outroDurationFrames);
  const title = String(input.title || '').trim();
  const coverNote = String(input.coverNote || '').trim();
  const outroText = String(input.outroText || '').trim();
  const bgm = input.bgm ? normalizePath(input.bgm) : null;
  const focusImageIndexes = Array.isArray(input.focusImageIndexes) ? input.focusImageIndexes.map((value) => Number(value)) : [2, 6];
  const focusSet = new Set(focusImageIndexes);

  const images = sortImagesByName(input.images || []).map((image, index) => {
    const focus = focusSet.has(index);
    return {
      id: index + 1,
      fileName: image.fileName,
      path: normalizePath(image.path),
      caption: image.caption ? String(image.caption).trim() : '',
      motion: index % 4,
      variant: focus ? 'focus' : 'gallery',
      durationFrames: focus
        ? imageDurationFrames + Number(styleTokens.timing.focusExtraFrames || 20)
        : imageDurationFrames - (index % 2 === 1 ? Number(styleTokens.timing.oddImageTrimFrames || 4) : 0),
    };
  });

  if (!images.length) {
    throw new Error('No images found for mixcut render.');
  }

  const titleFrames = title ? titleDurationFrames : 0;
  const totalFrames =
    titleFrames +
    images.reduce((sum, _image, index) => {
      const transitionPenalty = index === images.length - 1 ? 0 : transitionFrames;
      return sum + _image.durationFrames - transitionPenalty;
    }, 0) +
    outroDurationFrames;

  return {
    fps,
    width,
    height,
    title,
    coverNote,
    outroText,
    coverImage: input.coverImage ? normalizePath(input.coverImage) : images[images.length - 1].path,
    bgm,
    images,
    imageDurationFrames,
    transitionFrames,
    titleDurationFrames: titleFrames,
    outroDurationFrames,
    durationInFrames: totalFrames,
    zoomRange: input.zoomRange || styleTokens.motion.galleryZoom || mixcutDefaults.zoomRange,
    styleTokens,
  };
};
