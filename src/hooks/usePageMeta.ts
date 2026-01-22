import { useEffect } from 'react';

interface PageMeta {
  title: string;
  description: string;
}

export function usePageMeta({ title, description }: PageMeta) {
  useEffect(() => {
    // Set document title
    const previousTitle = document.title;
    document.title = `${title} | THERALINK`;

    // Set meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    const previousDescription = metaDescription?.getAttribute('content') || '';
    
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    }

    // Cleanup: restore previous values on unmount
    return () => {
      document.title = previousTitle;
      if (metaDescription) {
        metaDescription.setAttribute('content', previousDescription);
      }
    };
  }, [title, description]);
}
