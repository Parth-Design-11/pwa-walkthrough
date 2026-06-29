type ImageImport = string | { src: string }

export function assetSrc(img: ImageImport): string {
  return typeof img === 'string' ? img : img.src
}
