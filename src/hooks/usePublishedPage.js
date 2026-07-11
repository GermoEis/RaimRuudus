import { useEffect, useState } from 'react';
import { cloneHomePageData, defaultHomePageData } from '../puck/defaultHomePageData.js';
import { fetchPublishedPage } from '../services/pagesService.js';

export default function usePublishedPage(slug = 'home') {
  const [data, setData] = useState(() => cloneHomePageData(defaultHomePageData));
  const [source, setSource] = useState('fallback');

  useEffect(() => {
    let active = true;
    fetchPublishedPage(slug)
      .then((page) => {
        if (active && page?.published_data) {
          setData(page.published_data);
          setSource('supabase');
        }
      })
      .catch(() => {
        if (active) setSource('fallback');
      });
    return () => { active = false; };
  }, [slug]);

  return { data, source };
}
