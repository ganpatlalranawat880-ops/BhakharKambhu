import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AboutPage } from './components/AboutPage';
import { AdminDashboard } from './components/AdminDashboard';
import { ArtistWebsite } from './components/ArtistWebsite';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InitialSplash, RouteProgressBar } from './components/PageLoader';
import { DEFAULT_SITE_DATA } from './data/defaultContent';
import {
  auth,
  checkIsAdminUser,
  fetchPublicSiteData,
  testConnection,
} from './lib/firebase';
import type { SiteData } from './types';

type RoutePage = 'home' | 'about' | 'admin';

function parseHashRoute(): RoutePage {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'admin') return 'admin';
  if (hash === 'about') return 'about';
  return 'home';
}

export default function App() {
  const [siteData, setSiteData] = useState<SiteData>(DEFAULT_SITE_DATA);
  const [page, setPage] = useState<RoutePage>(() => parseHashRoute());
  const [initialLoading, setInitialLoading] = useState(true);
  const [routeLoading, setRouteLoading] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);

  const routeTimerRef = useRef<number | null>(null);
  const pendingScrollRef = useRef<string | undefined>(undefined);

  const loadSiteData = useCallback(async () => {
    const fresh = await fetchPublicSiteData();
    setSiteData(fresh);
  }, []);

  useEffect(() => {
    const bootStart = Date.now();
    void testConnection();
    void loadSiteData().finally(() => {
      const elapsed = Date.now() - bootStart;
      const remaining = Math.max(0, 360 - elapsed);
      window.setTimeout(() => setInitialLoading(false), remaining);
    });
  }, [loadSiteData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        setAdminChecking(true);
        void checkIsAdminUser(currentUser)
          .then((ok) => setIsAdmin(ok))
          .finally(() => setAdminChecking(false));
      } else {
        setIsAdmin(false);
        setAdminChecking(false);
      }
    });
    return unsub;
  }, []);

  // Update browser tab title dynamically per route
  useEffect(() => {
    if (page === 'about') {
      document.title = `About ${siteData.profile.artistName} — Biography & Journey`;
    } else if (page === 'admin') {
      document.title = `${siteData.profile.artistName} — Admin Panel`;
    } else {
      document.title = `${siteData.profile.artistName} — Singer, Songwriter & Musical Artist`;
    }
  }, [page, siteData.profile.artistName]);

  const pulseRouteLoader = useCallback(() => {
    if (routeTimerRef.current) window.clearTimeout(routeTimerRef.current);
    setRouteLoading(true);
    routeTimerRef.current = window.setTimeout(() => {
      setRouteLoading(false);
    }, 340);
  }, []);

  useEffect(() => {
    const onHash = () => {
      const next = parseHashRoute();
      setPage((prev) => {
        if (prev !== next) {
          pulseRouteLoader();
          pendingScrollRef.current = 'home';
        }
        return next;
      });
    };
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
      if (routeTimerRef.current) window.clearTimeout(routeTimerRef.current);
    };
  }, [pulseRouteLoader]);

  const scrollToSection = useCallback((sectionId?: string) => {
    if (!sectionId || sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleExitComplete = useCallback(() => {
    const targetSection = pendingScrollRef.current;
    pendingScrollRef.current = undefined;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (targetSection && targetSection !== 'home') {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(targetSection);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      });
    }
  }, []);

  const navigate = useCallback(
    (targetPage: 'home' | 'about', sectionId?: string) => {
      const switchingPage = page !== targetPage;
      if (switchingPage) {
        pulseRouteLoader();
        pendingScrollRef.current = targetPage === 'home' ? sectionId : 'home';
        window.location.hash = targetPage === 'about' ? 'about' : sectionId ?? 'home';
        setPage(targetPage);
      } else if (targetPage === 'home') {
        if (sectionId) {
          window.history.replaceState(null, '', `#${sectionId}`);
        }
        scrollToSection(sectionId);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [page, pulseRouteLoader, scrollToSection],
  );

  const backToSite = useCallback(() => {
    pulseRouteLoader();
    pendingScrollRef.current = 'home';
    window.history.pushState('', document.title, window.location.pathname + window.location.search);
    setPage('home');
  }, [pulseRouteLoader]);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <InitialSplash
          visible={initialLoading}
          logoUrl={siteData.profile.logoUrl}
          artistName={siteData.profile.artistName}
        />
        <RouteProgressBar loading={routeLoading} />

        <AnimatePresence mode="wait" onExitComplete={handleExitComplete}>
          {page === 'admin' ? (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <AdminDashboard
                user={user}
                authReady={authReady}
                isAdmin={isAdmin}
                adminChecking={adminChecking}
                data={siteData}
                onRefreshData={loadSiteData}
                onBackToSite={backToSite}
              />
            </motion.div>
          ) : page === 'about' ? (
            <motion.div
              key="about"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <AboutPage data={siteData} onNavigate={navigate} />
            </motion.div>
          ) : (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <ArtistWebsite data={siteData} onNavigate={navigate} />
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </ErrorBoundary>
  );
}
