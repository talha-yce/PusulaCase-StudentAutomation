import { useState, useEffect, FormEvent } from 'react';
import { getAllStudents, createStudent, deleteStudent, updateStudent, Student, CreateStudentPayload, UpdateStudentPayload } from '../services/studentService';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import {
  Box, Button, Flex, Heading, Spinner, Table, Thead, Tbody, Tr, Th, Td, TableContainer, useToast, VStack, FormControl, FormLabel, Input
} from '@chakra-ui/react';

const emptyNewStudent: CreateStudentPayload = {
  firstName: '', lastName: '', studentNumber: '', username: '', password: ''
};

const StudentsPage = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Modal State'leri
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Form State'leri
  const [newStudent, setNewStudent] = useState<CreateStudentPayload>(emptyNewStudent);

  // Yardımcı Hooks
  const { user } = useAuth();
  const toast = useToast();

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await getAllStudents();
      setStudents(data);
    } catch (err) {
      toast({ title: "Hata", description: "Öğrenciler yüklenemedi.", status: "error", duration: 5000, isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewStudent(prevState => ({ ...prevState, [name]: value }));
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editingStudent) return;
    const { name, value } = e.target;
    setEditingStudent(prevState => ({ ...prevState!, [name]: value }));
  }

  const handleCreateStudent = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const response = await createStudent(newStudent);
      await fetchStudents();
      setIsCreateModalOpen(false);
      setNewStudent(emptyNewStudent);
      toast({ title: "Başarılı", description: "Öğrenci eklendi.", status: "success" });
    } catch (error) {
      toast({ title: "Hata", description: "Öğrenci oluşturulamadı. Kullanıcı adı mevcut olabilir.", status: "error" });
    }
  };
  
  const handleUpdateStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    const payload: UpdateStudentPayload = {
        firstName: editingStudent.firstName,
        lastName: editingStudent.lastName,
        studentNumber: editingStudent.studentNumber
    };

    try {
        await updateStudent(editingStudent.id, payload);
        setStudents(students.map(s => s.id === editingStudent.id ? editingStudent : s));
        setEditingStudent(null);
        toast({ title: "Başarılı", description: "Öğrenci güncellendi.", status: "success" });
    } catch (error) {
        toast({ title: "Hata", description: "Öğrenci güncellenemedi.", status: "error" });
    }
  };

  const handleDeleteStudent = async (id: number) => {
    if (window.confirm("Bu öğrenciyi silmek istediğinizden emin misiniz?")) {
      try {
        await deleteStudent(id);
        setStudents(prevStudents => prevStudents.filter(student => student.id !== id));
        toast({ title: "Başarılı", description: "Öğrenci silindi.", status: "success" });
      } catch (error) {
        toast({ title: "Hata", description: "Öğrenci silinemedi.", status: "error" });
      }
    }
  };

  if (loading) {
    return (
      <Flex justify="center" align="center" height="50vh">
        <Spinner size="xl" />
      </Flex>
    );
  }

  return (
    <Box>
      <Flex justifyContent="space-between" alignItems="center" mb={6}>
        <Heading as="h2" size="lg">Öğrenci Yönetimi</Heading>
        {user?.role === 'Admin' && <Button colorScheme="teal" onClick={() => setIsCreateModalOpen(true)}>Yeni Öğrenci Ekle</Button>}
      </Flex>

      {/* Yeni Öğrenci Ekleme Modalı */}
      <Modal title="Yeni Öğrenci Ekle" isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)}>
        <Box as="form" onSubmit={handleCreateStudent}>
          <VStack spacing={4}>
            <FormControl isRequired><FormLabel>Adı</FormLabel><Input name="firstName" value={newStudent.firstName} onChange={handleInputChange} /></FormControl>
            <FormControl isRequired><FormLabel>Soyadı</FormLabel><Input name="lastName" value={newStudent.lastName} onChange={handleInputChange} /></FormControl>
            <FormControl isRequired><FormLabel>Öğrenci No</FormLabel><Input name="studentNumber" value={newStudent.studentNumber} onChange={handleInputChange} /></FormControl>
            <FormControl isRequired><FormLabel>Kullanıcı Adı</FormLabel><Input name="username" value={newStudent.username} onChange={handleInputChange} /></FormControl>
            <FormControl isRequired><FormLabel>Şifre</FormLabel><Input name="password" type="password" value={newStudent.password} onChange={handleInputChange} /></FormControl>
            <Button type="submit" colorScheme="blue" width="full">Oluştur</Button>
          </VStack>
        </Box>
      </Modal>

      {/* Öğrenci Düzenleme Modalı */}
      <Modal title="Öğrenci Bilgilerini Düzenle" isOpen={!!editingStudent} onClose={() => setEditingStudent(null)}>
        {editingStudent && (
          <Box as="form" onSubmit={handleUpdateStudent}>
            <VStack spacing={4}>
              <FormControl isRequired><FormLabel>Adı</FormLabel><Input name="firstName" value={editingStudent.firstName} onChange={handleEditInputChange} /></FormControl>
              <FormControl isRequired><FormLabel>Soyadı</FormLabel><Input name="lastName" value={editingStudent.lastName} onChange={handleEditInputChange} /></FormControl>
              <FormControl isRequired><FormLabel>Öğrenci No</FormLabel><Input name="studentNumber" value={editingStudent.studentNumber} onChange={handleEditInputChange} /></FormControl>
              <Button type="submit" colorScheme="green" width="full">Güncelle</Button>
            </VStack>
          </Box>
        )}
      </Modal>

      {/* --- DATA TABLE --- */}
      <TableContainer>
        <Table variant="striped">
          <Thead>
            <Tr><Th>Ad Soyad</Th><Th>Öğrenci No</Th><Th>Kullanıcı Adı</Th><Th>İşlemler</Th></Tr>
          </Thead>
          <Tbody>
            {students.map((student) => (
              <Tr key={student.id}>
                <Td>{student.firstName} {student.lastName}</Td>
                <Td>{student.studentNumber}</Td>
                <Td>{student.username}</Td>
                <Td>
                  <Button size="sm" mr={2} colorScheme="yellow" onClick={() => setEditingStudent(student)}>Düzenle</Button>
                  {user?.role === 'Admin' && <Button size="sm" colorScheme="red" onClick={() => handleDeleteStudent(student.id)}>Sil</Button>}
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default StudentsPage;