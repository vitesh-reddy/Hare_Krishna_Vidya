import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { optimizedImages } from '@/lib/optimizedImages';

const FALLBACK_SRC = '/assets/blog placeholder.jpg';
const CLOUDINARY_UPLOAD = '/image/upload/';
const CLOUDINARY_WIDTHS = [400, 800, 1200, 1600];

const isCloudinary = (src) => src.includes('res.cloudinary.com') && src.includes(CLOUDINARY_UPLOAD);
const cloudinaryUrl = (src, transform) => src.replace(CLOUDINARY_UPLOAD, `${CLOUDINARY_UPLOAD}${transform}/`);

const resolveImage = (src) => {
  if (!src) return { src: FALLBACK_SRC };

  const localPath = src.startsWith('assets/') ? `/${src}` : src;
  if (optimizedImages[localPath]) return optimizedImages[localPath];

  if (isCloudinary(src)) {
    return {
      src: cloudinaryUrl(src, 'f_auto,q_auto,c_limit,w_1200'),
      srcSet: CLOUDINARY_WIDTHS.map((w) => `${cloudinaryUrl(src, `f_auto,q_auto,c_limit,w_${w}`)} ${w}w`).join(', '),
      placeholder: cloudinaryUrl(src, 'f_auto,w_32,q_10,e_blur:1000'),
    };
  }

  return { src };
};

const BlurImage = ({
  src,
  alt,
  priority = false,
  sizes = '100vw',
  width,
  height,
  className = '',
  imgClassName = '',
  ...rest
}) => {
  const image = resolveImage(src);
  const imgRef = useRef(null);
  const [failedSrc, setFailedSrc] = useState(null);
  const [loadedSrc, setLoadedSrc] = useState(null);

  const failed = failedSrc === image.src;
  const currentSrc = failed ? FALLBACK_SRC : image.src;
  const loaded = loadedSrc === currentSrc;

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) setLoadedSrc(currentSrc);
  }, [currentSrc]);

  return (
    <span className={cn('relative block max-w-full overflow-hidden', className)}>
      <img
        ref={imgRef}
        src={currentSrc}
        srcSet={failed ? undefined : image.srcSet}
        sizes={image.srcSet && !failed ? sizes : undefined}
        alt={alt}
        width={width ?? image.width}
        height={height ?? image.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? undefined : 'async'}
        fetchPriority={priority ? 'high' : undefined}
        onLoad={() => setLoadedSrc(currentSrc)}
        onError={() => {
          if (!failed) setFailedSrc(image.src);
        }}
        className={cn('relative block h-full w-full', imgClassName)}
        {...rest}
      />
      {/* The blurred copy sits on top and fades out, so the real image is never at opacity 0 (which would delay LCP). */}
      {image.placeholder && (
        <img
          src={image.placeholder}
          alt=""
          aria-hidden="true"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={cn(
            'pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-xl transition-opacity duration-500 motion-reduce:transition-none',
            imgClassName,
            loaded ? 'opacity-0' : 'opacity-100'
          )}
        />
      )}
    </span>
  );
};

export default BlurImage;
