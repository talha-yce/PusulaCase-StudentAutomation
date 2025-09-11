// Path: src/pages/CoursesPage.tsx
import { useState, useEffect, FormEvent } from 'react';
import { getAllCourses, createCourse, Course, CreateCoursePayload } from '../services/courseService';
import { getAllTeachers, Teacher } from '../services/teacherService';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { Box, Heading, Spinner, Table, Thead, Tbody, Tr, Th, Td, TableContainer, Alert, AlertIcon, Link, Flex, Button, useToast, VStack, FormControl, FormLabel, Input, Select } from '@chakra-ui/react';

const emptyNewCourse: CreateCoursePayload = { name: '', code: '', teacherId: 0 };

const CoursesPage = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [newCourse, setNewCourse] = useState<CreateCoursePayload>(emptyNewCourse);
  const { user } = useAuth();
  const toast = useToast();

  const fetchCourses = async () => {
    try { setLoading(true); setCourses(await getAllCourses()); }
    catch { setError('Dersler yüklenirken bir hata oluştu.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCourses(); }, []);

  const openCreateModal = async () => {
    try {
      const teacherData = await getAllTeachers();
      if(teacherData.length === 0) {
        toast({ title: "Uyarı", description: "Ders eklemek için önce sisteme bir öğretmen eklemelisiniz.", status: "warning" });
        return;
      }
      setTeachers(teacherData);
      setIsCreateModalOpen(true);
    } catch {
      toast({ title: "Hata", description: "Öğretmen listesi yüklenemedi.", status: "error" });
    }
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewCourse(prev => ({ ...prev, [name]: name === 'teacherId' ? parseInt(value) : value }));
  };

  const handleCreateCourse = async (e: FormEvent) => {
    e.preventDefault();
    if (newCourse.teacherId === 0) {
        toast({ title: "Hata", description: "Lütfen bir öğretmen seçin.", status: "error" });
        return;
    }
    try {
      await createCourse(newCourse);
      fetchCourses();
      setIsCreateModalOpen(false);
      setNewCourse(emptyNewCourse);
      toast({ title: "Başarılı", description: "Ders oluşturuldu.", status: "success" });
    } catch {
      toast({ title: "Hata", description: "Ders oluşturulamadı.", status: "error" });
    }
  };

  if (loading) return <Spinner size="xl" />;
  if (error) return <Alert status="error"><AlertIcon />{error}</Alert>;

  return (
    <Box>
      <Flex justifyContent="space-between" alignItems="center" mb={6}>
        <Heading as="h2" size="lg">Ders Listesi</Heading>
        {user?.role === 'Admin' && <Button colorScheme="teal" onClick={openCreateModal}>Yeni Ders Ekle</Button>}
      </Flex>
      <Modal title="Yeni Ders Oluştur" isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)}>
        <Box as="form" onSubmit={handleCreateCourse}><VStack spacing={4}>
          <FormControl isRequired><FormLabel>Ders Adı</FormLabel><Input name="name" value={newCourse.name} onChange={handleInputChange} /></FormControl>
          <FormControl isRequired><FormLabel>Ders Kodu</FormLabel><Input name="code" value={newCourse.code} onChange={handleInputChange} /></FormControl>
          <FormControl isRequired><FormLabel>Öğretmen</FormLabel>
            <Select name="teacherId" placeholder="Öğretmen Seçin..." value={newCourse.teacherId} onChange={handleInputChange}>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
            </Select>
          </FormControl>
          <Button type="submit" colorScheme="blue" width="full">Oluştur</Button>
        </VStack></Box>
      </Modal>
      <TableContainer>
        <Table variant="striped">
          <Thead><Tr><Th>Kod</Th><Th>Ad</Th><Th>Öğretmen</Th><Th>Durum</Th>{(user?.role === 'Teacher' || user?.role === 'Admin') && <Th>İşlemler</Th>}</Tr></Thead>
          <Tbody>{courses.map(course => (
            <Tr key={course.id}>
              <Td>{course.code}</Td><Td>{course.name}</Td><Td>{course.teacherName}</Td><Td>{course.status}</Td>
              {(user?.role === 'Teacher' || user?.role === 'Admin') && (
                <Td><Link as={RouterLink} to={`/courses/${course.id}/manage`} color="teal.500" fontWeight="bold">Yönet</Link></Td>
              )}
            </Tr>
          ))}</Tbody>
        </Table>
      </TableContainer>
    </Box>
  );
};
export default CoursesPage;