import { Routes, Route, Navigate  } from 'react-router-dom';
import { Box, Flex } from '@chakra-ui/react';
import { useAuth } from './context/AuthContext';

// Layout ve Component'ler
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Sayfalar
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import StudentsPage from './pages/StudentsPage';
import TeachersPage from './pages/TeachersPage';
import CoursesPage from './pages/CoursesPage';
import MyGradesPage from './pages/MyGradesPage';
import CourseManagePage from './pages/CourseManagePage';
import AdminPage from './pages/AdminPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    );
  }

  return (
    <Flex direction="column" minH="100vh">
      <Navbar />
      <Box as="main" p={8} flex="1">
        <Routes>
          <Route path="/login" element={<HomePage />} />

          {/* Genel Korumalı Rotalar */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/courses" element={<CoursesPage />} />
          </Route>

          {/* Admin'e Özel Rotalar */}
          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/teachers" element={<TeachersPage />} />
          </Route>

          {/* Admin ve Öğretmene Özel Rotalar */}
          <Route element={<ProtectedRoute allowedRoles={['Admin', 'Teacher']} />}>
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/courses/:courseId/manage" element={<CourseManagePage />} />
          </Route>

          {/* Öğrenciye Özel Rotalar */}
          <Route element={<ProtectedRoute allowedRoles={['Student']} />}>
            <Route path="/my-grades" element={<MyGradesPage />} />
          </Route>

          {/* Eşleşmeyen Rotalar için 404 Sayfası */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Box>
    </Flex>
  );
}

export default App;