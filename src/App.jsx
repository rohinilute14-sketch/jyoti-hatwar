import './App.css'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import VisualEditAgent from '@/lib/VisualEditAgent'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { setupIframeMessaging } from './lib/iframe-messaging';
import PageNotFound from './lib/PageNotFound';
import ContactSupport from './components/ContactSupport';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { ThemeProvider } from '@/lib/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
const { Pages, mainPage, Layout: LayoutWrapper } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

setupIframeMessaging();

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      if (!window.location.pathname.startsWith('/admin')) {
        navigateToLogin();
        return null;
      }
    }
  }

  return (
    <LayoutWrapper>
      <Routes>
        <Route path="/" element={<ErrorBoundary><MainPage /></ErrorBoundary>} />
        {Object.entries(Pages).map(([path, Page]) => (
          <Route 
            key={path} 
            path={path === 'Admin' ? '/admin/*' : `/${path.toLowerCase()}`} 
            element={<ErrorBoundary><Page /></ErrorBoundary>} 
          />
        ))}
        <Route path="*" element={<ErrorBoundary><PageNotFound /></ErrorBoundary>} />
      </Routes>
    </LayoutWrapper>
  );
};

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="skuide-theme">
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <NavigationTracker />
            <AuthenticatedApp />
          </Router>
          <Toaster />
          <VisualEditAgent />
          <ContactSupport />
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;