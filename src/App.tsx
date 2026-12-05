import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { Layout } from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import { DoubtSolverPage } from './pages/DoubtSolverPage';
import { ExamModePage } from './pages/ExamModePage';
import { LandingPage } from './pages/LandingPage';
import { LectureListenerPage } from './pages/LectureListenerPage';
import { LibraryPage } from './pages/LibraryPage';
import { StudyStudioPage } from './pages/StudyStudioPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
    },
  },
});

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/studio" element={<StudyStudioPage />} />
                <Route path="/exam" element={<ExamModePage />} />
                <Route path="/lecture" element={<LectureListenerPage />} />
                <Route path="/doubts" element={<DoubtSolverPage />} />
                <Route path="/library" element={<LibraryPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </MotionConfig>
  );
}
