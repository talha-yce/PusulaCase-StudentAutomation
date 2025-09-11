// Path: src/pages/AdminPage.tsx
import { useState, useEffect } from 'react';
import { Box, Heading, Text, SimpleGrid, Stat, StatLabel, StatNumber, StatHelpText, Spinner, Alert, AlertIcon } from '@chakra-ui/react';
import { getAllStudents } from '../services/studentService';
import { getAllTeachers } from '../services/teacherService';
import { getAllCourses } from '../services/courseService';

const AdminPage = () => {
    const [stats, setStats] = useState({ studentCount: 0, teacherCount: 0, courseCount: 0 });
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Tüm verileri aynı anda çekmek için Promise.all kullanıyoruz
                const [students, teachers, courses] = await Promise.all([
                    getAllStudents(),
                    getAllTeachers(),
                    getAllCourses()
                ]);

                setStats({
                    studentCount: students.length,
                    teacherCount: teachers.length,
                    courseCount: courses.length,
                });
            } catch (err) {
                setError("Sistem verileri yüklenirken bir hata oluştu.");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) return <Spinner size="xl" />;
    if (error) return <Alert status="error"><AlertIcon />{error}</Alert>;

    return (
        <Box>
            <Heading as="h2" size="lg" mb={6}>Admin Paneli - Sistem Özeti</Heading>
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={10}>
                <Stat p={5} shadow="md" borderWidth="1px" borderRadius="md">
                    <StatLabel>Toplam Öğrenci</StatLabel>
                    <StatNumber>{stats.studentCount}</StatNumber>
                    <StatHelpText>Sistemdeki toplam kayıtlı öğrenci sayısı.</StatHelpText>
                </Stat>

                <Stat p={5} shadow="md" borderWidth="1px" borderRadius="md">
                    <StatLabel>Toplam Öğretmen</StatLabel>
                    <StatNumber>{stats.teacherCount}</StatNumber>
                    <StatHelpText>Sistemdeki toplam kayıtlı öğretmen sayısı.</StatHelpText>
                </Stat>

                <Stat p={5} shadow="md" borderWidth="1px" borderRadius="md">
                    <StatLabel>Toplam Ders</StatLabel>
                    <StatNumber>{stats.courseCount}</StatNumber>
                    <StatHelpText>Sistemde açılmış olan toplam ders sayısı.</StatHelpText>
                </Stat>
            </SimpleGrid>

            <Box mt={10}>
                <Heading as="h3" size="md">Hızlı İşlemler</Heading>
                <Text mt={2}>Öğrenci, öğretmen ve ders yönetimi için yukarıdaki menüyü kullanabilirsiniz.</Text>
            </Box>
        </Box>
    );
};

export default AdminPage;