import { useState, useEffect, FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  getEnrolledStudents, 
  updateStudentGrade, 
  enrollStudentToCourse, 
  unenrollStudent,
  updateCourseStatus,
  markAttendance,
  CourseEnrollment, 
  UpdateGradePayload 
} from '../services/courseService';
import { getAllStudents, Student } from '../services/studentService';
import Modal from '../components/Modal';
import {
  Box, Button, Flex, Heading, Spinner, Table, Thead, Tbody, Tr, Th, Td, TableContainer, useToast, Select, Input, FormControl, FormLabel, VStack
} from '@chakra-ui/react';

const CourseManagePage = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const [enrolledStudents, setEnrolledStudents] = useState<CourseEnrollment[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State'leri
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  const [currentEnrollment, setCurrentEnrollment] = useState<CourseEnrollment | null>(null);

  // Form State'leri
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [gradeData, setGradeData] = useState<{ grade: string, comment: string }>({ grade: '', comment: '' });
  
  // Yardımcı Hooks
  const toast = useToast();
  
  const fetchCourseData = async () => {
    if (!courseId) {
        toast({ title: "Hata", description: "Geçersiz Ders ID.", status: "error", duration: 5000, isClosable: true });
        navigate('/courses');
        return;
    }
    try {
      const enrolledData = await getEnrolledStudents(parseInt(courseId));
      setEnrolledStudents(enrolledData);
    } catch (err) {
      toast({ title: "Hata", description: "Ders bilgileri yüklenemedi.", status: "error", duration: 5000, isClosable: true });
    }
  };
  
  useEffect(() => {
    setLoading(true);
    fetchCourseData().finally(() => setLoading(false));
  }, [courseId]);

  const openEnrollModal = async () => {
    try {
      const allStudentsData = await getAllStudents();
      const enrolledStudentIds = new Set(enrolledStudents.map(s => s.studentId));
      const availableStudents = allStudentsData.filter(s => !enrolledStudentIds.has(s.id));
      setAllStudents(availableStudents);
      setIsEnrollModalOpen(true);
    } catch (error) {
      toast({ title: "Hata", description: "Öğrenci listesi yüklenemedi.", status: "error" });
    }
  };

  const handleEnrollStudent = async () => {
    if (!courseId || !selectedStudentId) return;
    try {
      await enrollStudentToCourse(parseInt(courseId), parseInt(selectedStudentId));
      setIsEnrollModalOpen(false);
      setSelectedStudentId('');
      fetchCourseData();
      toast({ title: "Başarılı", description: "Öğrenci derse eklendi.", status: "success" });
    } catch (error) {
      toast({ title: "Hata", description: "Öğrenci derse eklenemedi.", status: "error" });
    }
  };

  const handleUnenroll = async (enrollmentId: number, studentName: string) => {
    if (window.confirm(`${studentName} isimli öğrenciyi dersten çıkarmak istediğinize emin misiniz?`)) {
        try {
            await unenrollStudent(enrollmentId);
            fetchCourseData();
            toast({ title: "Başarılı", description: "Öğrenci dersten çıkarıldı.", status: "success" });
        } catch (error) {
            toast({ title: "Hata", description: "İşlem başarısız.", status: "error" });
        }
    }
  };

  const openGradeModal = (enrollment: CourseEnrollment) => {
    setCurrentEnrollment(enrollment);
    setGradeData({
        grade: enrollment.grade?.toString() || '',
        comment: enrollment.teacherComment || ''
    });
    setIsGradeModalOpen(true);
  };

  const handleGradeUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentEnrollment) return;
    
    const gradeValue = parseFloat(gradeData.grade);
    if (isNaN(gradeValue) || gradeValue < 0 || gradeValue > 100) {
      toast({ title: "Hata", description: "Lütfen 0-100 arasında geçerli bir not giriniz.", status: "warning" });
      return;
    }
    
    try {
      const payload: UpdateGradePayload = { grade: gradeValue, teacherComment: gradeData.comment };
      await updateStudentGrade(currentEnrollment.enrollmentId, payload);
      setIsGradeModalOpen(false);
      fetchCourseData();
      toast({ title: "Başarılı", description: "Not güncellendi.", status: "success" });
    } catch (error) {
      toast({ title: "Hata", description: "Not güncellenemedi.", status: "error" });
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!courseId || !newStatus) return;
    try {
        await updateCourseStatus(parseInt(courseId), newStatus);
        toast({ title: "Başarılı", description: "Ders durumu güncellendi.", status: "success" });
    } catch (error) {
        toast({ title: "Hata", description: "Durum güncellenemedi.", status: "error" });
    }
  };

  const handleMarkAttendance = async (enrollmentId: number, isPresent: boolean) => {
    try {
        await markAttendance(enrollmentId, new Date(), isPresent);
        toast({ title: "Başarılı", description: "Devamsızlık işlendi.", status: "success", duration: 2000 });
    } catch {
        toast({ title: "Hata", description: "Devamsızlık işlenemedi.", status: "error" });
    }
  };

  if (loading) return <Flex justify="center" align="center" height="50vh"><Spinner size="xl" /></Flex>;

  return (
    <Box>
      <Flex justifyContent="space-between" alignItems="center" mb={6} flexWrap="wrap" gap={4}>
        <Heading as="h2" size="lg">Ders Yönetimi</Heading>
        <Flex gap={4}>
            <Select placeholder="Ders Durumunu Değiştir" onChange={(e) => handleStatusChange(e.target.value)} width="200px">
                <option value="Planlanıyor">Planlanıyor</option>
                <option value="Ders Başladı">Ders Başladı</option>
                <option value="Ders Bitti">Ders Bitti</option>
            </Select>
            <Button colorScheme="green" onClick={openEnrollModal}>Derse Öğrenci Ekle</Button>
        </Flex>
      </Flex>

      <Modal title="Öğrenciyi Derse Ekle" isOpen={isEnrollModalOpen} onClose={() => setIsEnrollModalOpen(false)} onConfirm={handleEnrollStudent} confirmText="Ekle">
        <Select value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)} placeholder="Bir öğrenci seçin...">
          {allStudents.map(student => (
            <option key={student.id} value={student.id}>{student.firstName} {student.lastName} ({student.studentNumber})</option>
          ))}
        </Select>
      </Modal>

      <Modal title={`Not Ver: ${currentEnrollment?.studentFullName}`} isOpen={isGradeModalOpen} onClose={() => setIsGradeModalOpen(false)}>
        <Box as="form" onSubmit={handleGradeUpdate}>
            <VStack spacing={4}>
                <FormControl isRequired><FormLabel>Not (0-100)</FormLabel><Input type="number" value={gradeData.grade} onChange={e => setGradeData({...gradeData, comment: gradeData.comment, grade: e.target.value})} /></FormControl>
                <FormControl><FormLabel>Yorum</FormLabel><Input value={gradeData.comment} onChange={e => setGradeData({...gradeData, grade: gradeData.grade, comment: e.target.value})} /></FormControl>
                <Button type="submit" colorScheme="blue" width="full">Kaydet</Button>
            </VStack>
        </Box>
      </Modal>
      
      <TableContainer>
        <Table variant="striped">
          <Thead>
            <Tr><Th>Öğrenci</Th><Th>Not</Th><Th>Yorum</Th><Th>İşlemler</Th></Tr>
          </Thead>
          <Tbody>
            {enrolledStudents.map(e => (
              <Tr key={e.enrollmentId}>
                <Td>{e.studentFullName}</Td>
                <Td>{e.grade ?? '-'}</Td>
                <Td>{e.teacherComment ?? '-'}</Td>
                <Td>
                  <Flex gap={2} wrap="wrap">
                    <Button size="sm" colorScheme="blue" onClick={() => openGradeModal(e)}>Not Ver</Button>
                    <Button size="sm" colorScheme="green" onClick={() => handleMarkAttendance(e.enrollmentId, true)}>Geldi</Button>
                    <Button size="sm" colorScheme="orange" onClick={() => handleMarkAttendance(e.enrollmentId, false)}>Gelmedi</Button>
                    <Button size="sm" colorScheme="red" onClick={() => handleUnenroll(e.enrollmentId, e.studentFullName)}>Çıkar</Button>
                  </Flex>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default CourseManagePage;