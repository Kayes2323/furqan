'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Screen } from '../types';
import {
  type AppRoute,
  paramsToRoute,
  routeToUrl,
  routesEqual,
  isLegacyJourneyScreen,
} from '../lib/navigation';
import type { JourneyTab } from '../lib/journey-types';

export function useAppNavigation(scrollContainerRef?: RefObject<HTMLElement | null>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const route = paramsToRoute(searchParams);
  const scrollPositions = useRef(new Map<string, number>());
  const prevUrlRef = useRef<string | null>(null);

  const currentUrl = routeToUrl(route);

  useEffect(() => {
    const raw = searchParams.get('s');
    if (!raw) {
      router.replace('/?s=home', { scroll: false });
    } else if (isLegacyJourneyScreen(raw)) {
      // old ?s=khatm / ?s=nazera links land in the matching Quran Journey section
      router.replace(currentUrl, { scroll: false });
    }
  }, [router, searchParams, currentUrl]);

  useEffect(() => {
    const el = scrollContainerRef?.current;
    const prevUrl = prevUrlRef.current;

    if (prevUrl && el) {
      scrollPositions.current.set(prevUrl, el.scrollTop);
    }

    if (el && scrollPositions.current.has(currentUrl)) {
      const saved = scrollPositions.current.get(currentUrl) ?? 0;
      requestAnimationFrame(() => {
        if (scrollContainerRef?.current) {
          scrollContainerRef.current.scrollTop = saved;
        }
      });
    } else if (el) {
      requestAnimationFrame(() => {
        if (scrollContainerRef?.current) {
          scrollContainerRef.current.scrollTop = 0;
        }
      });
    }

    prevUrlRef.current = currentUrl;
  }, [currentUrl, scrollContainerRef]);

  const navigate = useCallback(
    (next: AppRoute, options?: { replace?: boolean }) => {
      const url = routeToUrl(next);
      if (!options?.replace && url === currentUrl) return;
      if (options?.replace) {
        router.replace(url, { scroll: false });
      } else {
        router.push(url, { scroll: false });
      }
    },
    [router, currentUrl],
  );

  const navigateScreen = useCallback(
    (screen: Screen) => {
      const next: AppRoute = { screen };
      if (routesEqual(route, next)) return;
      navigate(next);
    },
    [navigate, route],
  );

  const back = useCallback(() => {
    router.back();
  }, [router]);

  const openChapter = useCallback(
    (chapterId: string) => {
      navigate({ screen: 'sirah-read', chapter: chapterId });
    },
    [navigate],
  );

  const openPart = useCallback(
    (partId: string) => {
      navigate({ screen: 'sirah-part', part: partId });
    },
    [navigate],
  );

  const openZikrSection = useCallback(
    (sectionId: string) => {
      navigate({ screen: 'zikr-section', zikrSection: sectionId });
    },
    [navigate],
  );

  const openZikrReading = useCallback(
    (sectionId: string, itemId?: string) => {
      navigate({ screen: 'zikr-read', zikrSection: sectionId, zikrItem: itemId });
    },
    [navigate],
  );

  const openZikrTracker = useCallback(() => {
    navigate({ screen: 'zikr-tracker' });
  }, [navigate]);

  const openZikrGarden = useCallback(() => {
    navigate({ screen: 'zikr-garden' });
  }, [navigate]);

  const openReader = useCallback(() => {
    navigate({ screen: 'reader' });
  }, [navigate]);

  const openReaderSurah = useCallback(
    (surah: number, ayah?: number) => {
      navigate({ screen: 'reader-surah', readerSurah: surah, readerAyah: ayah });
    },
    [navigate],
  );

  const openReaderSearch = useCallback(() => {
    navigate({ screen: 'reader-search' });
  }, [navigate]);

  const openReaderBookmarks = useCallback(() => {
    navigate({ screen: 'reader-bookmarks' });
  }, [navigate]);

  const openQuranJourney = useCallback(
    (journeyTab?: JourneyTab, options?: { replace?: boolean }) => {
      navigate({ screen: 'quran-journey', journeyTab: journeyTab ?? 'plan' }, options);
    },
    [navigate],
  );

  const openKhatm = useCallback(() => {
    navigate({ screen: 'quran-journey', journeyTab: 'khatm' }, { replace: true });
  }, [navigate]);

  const openKhatmSetup = useCallback(() => {
    navigate({ screen: 'khatm-setup' });
  }, [navigate]);

  const openNazera = useCallback(() => {
    navigate({ screen: 'quran-journey', journeyTab: 'nazera' }, { replace: true });
  }, [navigate]);

  const openNazeraSetup = useCallback(() => {
    navigate({ screen: 'nazera-setup' });
  }, [navigate]);

  const openRecite = useCallback(() => {
    navigate({ screen: 'recite' });
  }, [navigate]);

  const openQuranHub = useCallback(() => {
    navigate({ screen: 'quran-hub' });
  }, [navigate]);

  const openResearch = useCallback(
    (researchCategory?: string) => {
      navigate({ screen: 'research', researchCategory });
    },
    [navigate],
  );

  const openQuranTopics = useCallback(() => {
    navigate({ screen: 'quran-topics' });
  }, [navigate]);

  const openTopicDetail = useCallback(
    (topicId: string) => {
      navigate({ screen: 'topic-detail', topicId });
    },
    [navigate],
  );

  const openImportantDetail = useCallback(
    (importantId: string) => {
      navigate({ screen: 'important-detail', importantId });
    },
    [navigate],
  );

  const openSunnahLifeAreas = useCallback(() => {
    navigate({ screen: 'sunnah-life-areas' });
  }, [navigate]);

  const openSunnahLifeAreaDetail = useCallback(
    (lifeAreaId: string) => {
      navigate({ screen: 'sunnah-life-area-detail', lifeAreaId });
    },
    [navigate],
  );

  const openSunnahPracticeDetail = useCallback(
    (practiceId: string) => {
      navigate({ screen: 'sunnah-practice-detail', practiceId });
    },
    [navigate],
  );

  return {
    route,
    screen: route.screen,
    chapterId: route.chapter ?? 'ch-01',
    partId: route.part ?? 'part-1',
    zikrSectionId: route.zikrSection ?? 'morning-evening',
    zikrItemId: route.zikrItem,
    readerSurahNumber: route.readerSurah ?? 1,
    readerAyahNumber: route.readerAyah,
    topicId: route.topicId ?? 'sabr',
    importantId: route.importantId ?? 'al-mulk',
    lifeAreaId: route.lifeAreaId ?? 'relationship-with-allah',
    practiceId: route.practiceId ?? 'sp-fajr-prayer',
    researchCategoryId: route.researchCategory,
    navigate,
    navigateScreen,
    back,
    openChapter,
    openPart,
    openZikrSection,
    openZikrReading,
    openZikrTracker,
    openZikrGarden,
    openReader,
    openReaderSurah,
    openReaderSearch,
    openReaderBookmarks,
    journeyTab: route.journeyTab ?? 'plan',
    openQuranJourney,
    openKhatm,
    openKhatmSetup,
    openNazera,
    openNazeraSetup,
    openRecite,
    openQuranHub,
    openResearch,
    openQuranTopics,
    openTopicDetail,
    openImportantDetail,
    openSunnahLifeAreas,
    openSunnahLifeAreaDetail,
    openSunnahPracticeDetail,
  };
}
