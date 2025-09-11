// Path: src/pages/LoginPage.tsx
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../services/api';
import { useNavigate, Navigate, useLocation } from 'react-router-dom';
import {
  Box, Button, FormControl, FormLabel, Input, VStack, Heading, Alert, AlertIcon, Center
} from '@chakra-ui/react';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  if (user) {
    return <Navigate to="/" />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const response = await apiClient.post('/auth/login', { username, password });
      if (response.data.token) {
        login(response.data.token);
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError('Kullanıcı adı veya şifre hatalı.');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Center height="100vh" bg="gray.50">
      <Box as="form" onSubmit={handleSubmit} p={8} borderWidth={1} borderRadius="lg" boxShadow="lg" width="sm" bg="white">
        <VStack spacing={4}>
          <Heading>OBS Giriş</Heading>
          <FormControl isRequired>
            <FormLabel>Kullanıcı Adı</FormLabel>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Kullanıcı adınızı girin"
            />
          </FormControl>
          <FormControl isRequired>
            <FormLabel>Şifre</FormLabel>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Şifrenizi girin"
            />
          </FormControl>
          {error && (
            <Alert status="error" borderRadius="md">
              <AlertIcon />
              {error}
            </Alert>
          )}
          <Button type="submit" colorScheme="teal" width="full" isLoading={isLoading}>
            Giriş Yap
          </Button>
        </VStack>
      </Box>
    </Center>
  );
};

export default LoginPage;