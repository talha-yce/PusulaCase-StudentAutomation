import { Box, Flex, Link as ChakraLink, Button, Text, Spacer } from '@chakra-ui/react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <Flex as="nav" bg="gray.800" color="white" padding={4} alignItems="center" boxShadow="md">
            <ChakraLink as={RouterLink} to="/" fontWeight="bold" fontSize="lg">OBS</ChakraLink>
            <Flex ml={10} gap={4}>
                <ChakraLink as={RouterLink} to="/courses">Dersler</ChakraLink>
                    {user?.role === 'Admin' && <ChakraLink as={RouterLink} to="/admin">Admin Paneli</ChakraLink>}
                {user?.role === 'Admin' && <ChakraLink as={RouterLink} to="/teachers">Öğretmenler</ChakraLink>}
                {(user?.role === 'Admin' || user?.role === 'Teacher') && <ChakraLink as={RouterLink} to="/students">Öğrenciler</ChakraLink>}
                {user?.role === 'Student' && <ChakraLink as={RouterLink} to="/my-grades">Notlarım</ChakraLink>}
            </Flex>
            <Spacer />
            {user && (
                <Flex alignItems="center" gap={4}>
                    <Text>Hoş geldin, {user.unique_name} ({user.role})</Text>
                    <Button colorScheme="teal" variant="solid" onClick={handleLogout}>Çıkış Yap</Button>
                </Flex>
            )}
        </Flex>
    );
};

export default Navbar;