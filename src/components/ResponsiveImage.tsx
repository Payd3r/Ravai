import type { ImgHTMLAttributes } from 'react';
import imageManifest from '../data/imageManifest.json';

type ImageAsset = {
  width: number;
  height: number;
  variants: { width: number; avif: string; webp: string }[];
};

type ResponsiveImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
};

// Use the same URLs in prerendered HTML and React so loading starts before hydration.
export default function ResponsiveImage({ src, alt, sizes, priority = false, loading, ...props }: ResponsiveImageProps) {
  const asset = (imageManifest as Record<string, ImageAsset>)[src];
  const image = (
    <img
      {...props}
      src={asset?.variants.at(-1)?.webp ?? src}
      srcSet={asset?.variants.map(v => `${v.webp} ${v.width}w`).join(', ')}
      sizes={asset ? sizes : undefined}
      width={asset?.width}
      height={asset?.height}
      alt={alt}
      loading={loading ?? (priority ? 'eager' : 'lazy')}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  );
  return asset ? (
    <picture>
      <source type="image/avif" srcSet={asset.variants.map(v => `${v.avif} ${v.width}w`).join(', ')} sizes={sizes} />
      <source type="image/webp" srcSet={asset.variants.map(v => `${v.webp} ${v.width}w`).join(', ')} sizes={sizes} />
      {image}
    </picture>
  ) : image;
}
