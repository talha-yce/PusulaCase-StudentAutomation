// Path: src/pages/HomePage.tsx
import { useAuth } from '../context/AuthContext';
import { Box, Heading, Text } from '@chakra-ui/react';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <Box>
      <Heading as="h1" size="xl" mb={4}>Öğrenci Otomasyon Sistemine Hoş Geldiniz</Heading>
      {user && (
        <Text fontSize="lg">
          Merhaba, <strong>{user.unique_name}</strong>. Sisteme <strong>{user.role}</strong> rolü ile giriş yaptınız.
        </Text>
      )}
      <Text mt={4}>
        Gezinmek için yukarıdaki menüyü kullanabilirsiniz.
      </Text>
    </Box>
  );
};

export default HomePage;