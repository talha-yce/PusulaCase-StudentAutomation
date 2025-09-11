// Path: src/pages/TeachersPage.tsx
import { useState, useEffect, FormEvent } from 'react';
import { getAllTeachers, createTeacher, deleteTeacher, updateTeacher, Teacher, CreateTeacherPayload, UpdateTeacherPayload } from '../services/teacherService';
import Modal from '../components/Modal';
import {
  Box, Button, Flex, Heading, Spinner, Table, Thead, Tbody, Tr, Th, Td, TableContainer, useToast, VStack, FormControl, FormLabel, Input
} from '@chakra-ui/react';

const emptyNewTeacher: CreateTeacherPayload = { firstName: '', lastName: '', username: '', password: '' };

const TeachersPage = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [newTeacher, setNewTeacher] = useState<CreateTeacherPayload>(emptyNewTeacher);
  const toast = useToast();

  const fetchTeachers = async () => {
    try { setLoading(true); setTeachers(await getAllTeachers()); }
    catch { toast({ title: "Hata", description: "Öğretmenler yüklenemedi.", status: "error" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTeachers(); }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewTeacher(prevState => ({ ...prevState, [name]: value }));
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editingTeacher) return;
    const { name, value } = e.target;
    setEditingTeacher(prevState => ({ ...prevState!, [name]: value }));
  };

  const handleCreateTeacher = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await createTeacher(newTeacher);
      fetchTeachers();
      setIsCreateModalOpen(false);
      setNewTeacher(emptyNewTeacher);
      toast({ title: "Başarılı", description: "Öğretmen eklendi.", status: "success" });
    } catch (error) {
      toast({ title: "Hata", description: "Öğretmen oluşturulamadı.", status: "error" });
    }
  };

  const handleUpdateTeacher = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;
    const payload: UpdateTeacherPayload = { firstName: editingTeacher.firstName, lastName: editingTeacher.lastName };
    try {
      await updateTeacher(editingTeacher.id, payload);
      setTeachers(teachers.map(t => t.id === editingTeacher.id ? editingTeacher : t));
      setEditingTeacher(null);
      toast({ title: "Başarılı", description: "Öğretmen güncellendi.", status: "success" });
    } catch (error) {
      toast({ title: "Hata", description: "Öğretmen güncellenemedi.", status: "error" });
    }
  };

  const handleDeleteTeacher = async (id: number) => {
    if (window.confirm("Bu öğretmeni silmek istediğinizden emin misiniz?")) {
      try {
        await deleteTeacher(id);
        setTeachers(prev => prev.filter(t => t.id !== id));
        toast({ title: "Başarılı", description: "Öğretmen silindi.", status: "success" });
      } catch (error) {
        toast({ title: "Hata", description: "Öğretmen silinemedi.", status: "error" });
      }
    }
  };

  if (loading) return <Flex justify="center" align="center" height="50vh"><Spinner size="xl" /></Flex>;

  return (
    <Box>
      <Flex justifyContent="space-between" alignItems="center" mb={6}>
        <Heading as="h2" size="lg">Öğretmen Yönetimi</Heading>
        <Button colorScheme="teal" onClick={() => setIsCreateModalOpen(true)}>Yeni Öğretmen Ekle</Button>
      </Flex>
      <Modal title="Yeni Öğretmen Ekle" isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)}>
        <Box as="form" onSubmit={handleCreateTeacher}><VStack spacing={4}>
          <FormControl isRequired><FormLabel>Adı</FormLabel><Input name="firstName" value={newTeacher.firstName} onChange={handleInputChange} /></FormControl>
          <FormControl isRequired><FormLabel>Soyadı</FormLabel><Input name="lastName" value={newTeacher.lastName} onChange={handleInputChange} /></FormControl>
          <FormControl isRequired><FormLabel>Kullanıcı Adı</FormLabel><Input name="username" value={newTeacher.username} onChange={handleInputChange} /></FormControl>
          <FormControl isRequired><FormLabel>Şifre</FormLabel><Input name="password" type="password" value={newTeacher.password} onChange={handleInputChange} /></FormControl>
          <Button type="submit" colorScheme="blue" width="full">Oluştur</Button>
        </VStack></Box>
      </Modal>
      <Modal title="Öğretmen Düzenle" isOpen={!!editingTeacher} onClose={() => setEditingTeacher(null)}>
        {editingTeacher && <Box as="form" onSubmit={handleUpdateTeacher}><VStack spacing={4}>
          <FormControl isRequired><FormLabel>Adı</FormLabel><Input name="firstName" value={editingTeacher.firstName} onChange={handleEditInputChange} /></FormControl>
          <FormControl isRequired><FormLabel>Soyadı</FormLabel><Input name="lastName" value={editingTeacher.lastName} onChange={handleEditInputChange} /></FormControl>
          <Button type="submit" colorScheme="green" width="full">Güncelle</Button>
        </VStack></Box>}
      </Modal>
      <TableContainer>
        <Table variant="striped">
          <Thead><Tr><Th>Ad Soyad</Th><Th>Kullanıcı Adı</Th><Th>İşlemler</Th></Tr></Thead>
          <Tbody>{teachers.map((teacher) => (
            <Tr key={teacher.id}>
              <Td>{teacher.firstName} {teacher.lastName}</Td><Td>{teacher.username}</Td>
              <Td>
                <Button size="sm" colorScheme="yellow" mr={2} onClick={() => setEditingTeacher(teacher)}>Düzenle</Button>
                <Button size="sm" colorScheme="red" onClick={() => handleDeleteTeacher(teacher.id)}>Sil</Button>
              </Td>
            </Tr>
          ))}</Tbody>
        </Table>
      </TableContainer>
    </Box>
  );
};
export default TeachersPage;