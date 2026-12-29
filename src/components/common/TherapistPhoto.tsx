import { useEffect, useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import { AvatarImage } from '@/components/ui/avatar';
import { knownTherapistPhotoLink, therapistPhotoLink } from '@/lib/therapistPhoto';

/**
 * The link to show for a stored therapist photo address. Therapist photos are
 * private, so the stored address never goes into an <img> directly: this asks
 * for a short-lived link and gives null until there is one, or when this
 * person may not see the photo.
 */
export function useTherapistPhoto(url: string | null | undefined, inviteToken?: string): string | null {
  const [found, setFound] = useState<{ url: string | null | undefined; link: string | null }>({ url: undefined, link: null });
  useEffect(() => {
    let live = true;
    void therapistPhotoLink(url, inviteToken).then((link) => { if (live) setFound({ url, link }); });
    return () => { live = false; };
  }, [url, inviteToken]);
  return found.url === url ? found.link : knownTherapistPhotoLink(url);
}

type PhotoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> & {
  src: string | null | undefined;
  alt: string;
  /** Shown while the link is fetched, when there is no photo, or when it cannot be seen. */
  fallback?: ReactNode;
  inviteToken?: string;
};

/** A therapist's photo, or `fallback` (usually their initials). */
export function TherapistPhotoImg({ src, alt, fallback = null, inviteToken, ...img }: PhotoProps) {
  const link = useTherapistPhoto(src, inviteToken);
  const [broken, setBroken] = useState<string | null>(null);
  if (!link || broken === link) return <>{fallback}</>;
  return <img {...img} src={link} alt={alt} onError={() => setBroken(link)} />;
}

/** The same, for the round Avatar: renders nothing until there is a link, so the initials show. */
export function TherapistAvatarImage({ src }: { src: string | null | undefined }) {
  const link = useTherapistPhoto(src);
  return link ? <AvatarImage src={link} /> : null;
}
