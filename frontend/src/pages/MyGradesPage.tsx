import { useState, useEffect } from 'react';
import { getMyGrades, getMyAttendances, GradeInfo, AttendanceInfo } from '../services/studentService'; 
import { 
    Box, Heading, Spinner, Alert, AlertIcon, Text, VStack, 
    Table, Thead, Tbody, Tr, Th, Td, TableContainer 
} from '@chakra-ui/react';

const MyGradesPage = () => {
    const [grades, setGrades] = useState<GradeInfo[]>([]);
    const [attendances, setAttendances] = useState<AttendanceInfo[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [gradesData, attendanceData] = await Promise.all([
                    getMyGrades(),
                    getMyAttendances()
                ]);
                setGrades(gradesData);
                setAttendances(attendanceData);
            } catch (err) {
                setError("Bilgileriniz yüklenemedi.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <Spinner size="xl" />;
    if (error) return <Alert status="error"><AlertIcon />{error}</Alert>;

    return (
        <Box>
            <Heading as="h2" size="lg" mb={6}>Ders Notlarım</Heading>
            {grades.length > 0 ? (
                <VStack spacing={4} align="stretch" mb={10}>
                    {grades.map((gradeInfo, index) => (
                        <Box key={index} p={5} shadow="md" borderWidth="1px" borderRadius="md">
                            <Heading fontSize="xl">{gradeInfo.courseName} ({gradeInfo.courseCode})</Heading>
                            <Text mt={4}><strong>Not:</strong> {gradeInfo.grade ?? 'Henüz girilmedi'}</Text>
                            <Text><strong>Öğretmen Yorumu:</strong> {gradeInfo.teacherComment ?? '-'}</Text>
                        </Box>
                    ))}
                </VStack>
            ) : <Text>Henüz girilmiş bir notunuz bulunmamaktadır.</Text>}

            <Heading as="h2" size="lg" mt={10} mb={6}>Devamsızlık Durumu</Heading>
            {attendances.length > 0 ? (
                 <TableContainer>
                    <Table variant="simple">
                        <Thead>
                            <Tr><Th>Ders Adı</Th><Th>Tarih</Th><Th>Durum</Th></Tr>
                        </Thead>
                        <Tbody>
                            {attendances.map((att, index) => (
                                <Tr key={index}>
                                    <Td>{att.courseName}</Td>
                                    <Td>{new Date(att.date).toLocaleDateString()}</Td>
                                    <Td color={att.isPresent ? 'green.500' : 'red.500'}>
                                        {att.isPresent ? 'Katıldı' : 'Katılmadı'}
                                    </Td>
                                </Tr>
                            ))}
                        </Tbody>
                    </Table>
                </TableContainer>
            ) : <Text>Devamsızlık kaydınız bulunmamaktadır.</Text>}
        </Box>
    );
};

export default MyGradesPage;