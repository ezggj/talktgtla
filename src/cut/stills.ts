export function stillFor(scene: string): string | null {
  if (scene === 'slate' || scene === 'mistake') return null
  if (scene === 'counter' || scene === 'bowl' || scene === 'window') return '/cut/frame-bowl.jpg'
  if (scene === 'sign') return '/cut/frame-end.jpg'
  return '/cut/frame-street.jpg'
}

export function stillIsQuiet(scene: string): boolean {
  return scene === 'dim'
}
