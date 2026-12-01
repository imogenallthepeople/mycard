// Output size presets. The card layout adapts to each (see the template's layouts()).
export const SIZES = {
  story: { label: 'Story', width: 1080, height: 1920 },
  portrait: { label: 'Portrait post', width: 1080, height: 1350 },
  square: { label: 'Square', width: 1080, height: 1080 },
  landscape: { label: 'Landscape', width: 1600, height: 900 },
};

export const getSize = (key) => (SIZES[key] ? { key, ...SIZES[key] } : { key: 'story', ...SIZES.story });
