// Icon and colors for each activity category (the colored tiles in the Figma design).
export const CATEGORY_STYLES = {
  Sports: { icon: 'ball', color: '#c2410c', background: '#ffedd5' },
  Study: { icon: 'book', color: '#1d4ed8', background: '#dbeafe' },
  Social: { icon: 'film', color: '#7e22ce', background: '#f3e8ff' },
  Food: { icon: 'utensils', color: '#a16207', background: '#fef3c7' },
  Fitness: { icon: 'dumbbell', color: '#15803d', background: '#dcfce7' },
  Gaming: { icon: 'gamepad', color: '#be185d', background: '#fce7f3' },
  Event: { icon: 'star', color: '#5b2a86', background: '#ede4f7' },
}

export function categoryStyle(category) {
  return CATEGORY_STYLES[category] || CATEGORY_STYLES.Event
}
