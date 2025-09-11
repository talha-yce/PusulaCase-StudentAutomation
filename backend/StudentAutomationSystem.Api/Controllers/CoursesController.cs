using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentAutomationSystem.Api.Data;
using StudentAutomationSystem.Core.Dtos;
using StudentAutomationSystem.Core.Entities;
using System.Security.Claims;

namespace StudentAutomationSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CoursesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public CoursesController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateCourse(CreateCourseDto createCourseDto)
    {
        var teacherExists = await _context.Teachers.AnyAsync(t => t.Id == createCourseDto.TeacherId);
        if (!teacherExists) return BadRequest("Belirtilen ID ile bir öğretmen bulunamadı.");

        var newCourse = new Course {
            Name = createCourseDto.Name, Code = createCourseDto.Code,
            TeacherId = createCourseDto.TeacherId, Status = "Planlanıyor"
        };

        _context.Courses.Add(newCourse);
        await _context.SaveChangesAsync();
        return Ok(newCourse);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetCourseById(int id)
    {
        var course = await _context.Courses.Include(c => c.Teacher).Where(c => c.Id == id)
            .Select(c => new CourseDto {
                Id = c.Id, Name = c.Name, Code = c.Code, Status = c.Status,
                TeacherId = c.TeacherId, TeacherName = c.Teacher.FirstName + " " + c.Teacher.LastName
            }).FirstOrDefaultAsync();
        if (course == null) return NotFound();
        return Ok(course);
    }

    [HttpGet]
    public async Task<IActionResult> GetAllCourses()
    {
        var courses = await _context.Courses.Include(c => c.Teacher)
            .Select(c => new CourseDto {
                Id = c.Id, Name = c.Name, Code = c.Code, Status = c.Status,
                TeacherId = c.TeacherId, TeacherName = c.Teacher.FirstName + " " + c.Teacher.LastName
            }).ToListAsync();
        return Ok(courses);
    }

    // --- YÖNETİM ENDPOINT'LERİ ---

    [HttpPatch("{id}/status")]
    [Authorize(Roles = "Admin,Teacher")]
    public async Task<IActionResult> UpdateCourseStatus(int id, UpdateCourseStatusDto updateDto)
    {
        var courseToUpdate = await _context.Courses.FindAsync(id);
        if (courseToUpdate == null) return NotFound("Ders bulunamadı.");

        if (User.IsInRole("Teacher")) {
            var teacherId = await GetCurrentTeacherId();
            if (teacherId == null || courseToUpdate.TeacherId != teacherId)
                return Forbid("Bu dersi güncelleme yetkiniz yok.");
        }
        
        courseToUpdate.Status = updateDto.Status;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("{courseId}/enroll/{studentId}")]
    [Authorize(Roles = "Admin,Teacher")]
    public async Task<IActionResult> EnrollStudent(int courseId, int studentId)
    {
        var course = await _context.Courses.FindAsync(courseId);
        if (course == null) return NotFound("Ders bulunamadı.");

        if (User.IsInRole("Teacher")) {
            var teacherId = await GetCurrentTeacherId();
            if (teacherId == null || course.TeacherId != teacherId)
                return Forbid("Bu ders üzerinde yetkiniz yok.");
        }
        
        var studentExists = await _context.Students.AnyAsync(s => s.Id == studentId);
        if (!studentExists) return NotFound("Öğrenci bulunamadı.");

        var alreadyEnrolled = await _context.Enrollments.AnyAsync(e => e.CourseId == courseId && e.StudentId == studentId);
        if (alreadyEnrolled) return BadRequest("Öğrenci bu derse zaten kayıtlı.");
        
        var enrollment = new Enrollment { CourseId = courseId, StudentId = studentId };
        _context.Enrollments.Add(enrollment);
        await _context.SaveChangesAsync();
        return Ok("Öğrenci derse başarıyla kaydedildi.");
    }
    
    [HttpDelete("/api/enrollments/{enrollmentId}")]
    [Authorize(Roles = "Admin,Teacher")]
    public async Task<IActionResult> UnenrollStudent(int enrollmentId)
    {
        var enrollment = await _context.Enrollments.Include(e => e.Course).FirstOrDefaultAsync(e => e.Id == enrollmentId);
        if (enrollment == null) return NotFound("Kayıt bulunamadı.");

        if (User.IsInRole("Teacher")) {
            var teacherId = await GetCurrentTeacherId();
            if (teacherId == null || enrollment.Course.TeacherId != teacherId)
                return Forbid("Bu kayıt üzerinde yetkiniz yok.");
        }
        
        _context.Enrollments.Remove(enrollment);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("{courseId}/enrollments")]
    [Authorize(Roles = "Admin,Teacher")]
    public async Task<IActionResult> GetEnrolledStudents(int courseId)
    {
        var course = await _context.Courses.FindAsync(courseId);
        if (course == null) return NotFound("Ders bulunamadı.");

        if (User.IsInRole("Teacher")) {
            var teacherId = await GetCurrentTeacherId();
            if (teacherId == null || course.TeacherId != teacherId)
                return Forbid("Bu dersin kayıtlarını görme yetkiniz yok.");
        }

        var enrollments = await _context.Enrollments
            .Where(e => e.CourseId == courseId)
            .Include(e => e.Student)
            .Select(e => new CourseEnrollmentDto {
                EnrollmentId = e.Id, StudentId = e.StudentId,
                StudentFullName = e.Student.FirstName + " " + e.Student.LastName,
                Grade = e.Grade, TeacherComment = e.TeacherComment
            }).ToListAsync();
        return Ok(enrollments);
    }
    
    [HttpPut("/api/enrollments/{enrollmentId}/grade")]
    [Authorize(Roles = "Admin,Teacher")]
    public async Task<IActionResult> UpdateStudentGrade(int enrollmentId, UpdateGradeDto updateDto)
    {
        var enrollment = await _context.Enrollments.Include(e => e.Course).FirstOrDefaultAsync(e => e.Id == enrollmentId);
        if (enrollment == null) return NotFound("Kayıt bulunamadı.");

        if (User.IsInRole("Teacher")) {
            var teacherId = await GetCurrentTeacherId();
            if (teacherId == null || enrollment.Course.TeacherId != teacherId)
                return Forbid("Bu kayıt üzerinde yetkiniz yok.");
        }

        enrollment.Grade = updateDto.Grade;
        enrollment.TeacherComment = updateDto.TeacherComment;
        await _context.SaveChangesAsync();
        return NoContent();
    }
    
    [HttpPost("/api/enrollments/{enrollmentId}/attendance")]
    [Authorize(Roles = "Admin,Teacher")] 
    public async Task<IActionResult> MarkAttendance(int enrollmentId, MarkAttendanceDto attendanceDto)
    {
        var enrollment = await _context.Enrollments.Include(e => e.Course).FirstOrDefaultAsync(e => e.Id == enrollmentId);
        if (enrollment == null) return NotFound("Kayıt bulunamadı.");

        if (User.IsInRole("Teacher")) {
            var teacherId = await GetCurrentTeacherId();
            if (teacherId == null || enrollment.Course.TeacherId != teacherId)
                return Forbid("Bu kayıt üzerinde yetkiniz yok.");
        }

        var existingAttendance = await _context.Attendances
            .FirstOrDefaultAsync(a => a.EnrollmentId == enrollmentId && a.Date.Date == attendanceDto.Date.Date);

        if (existingAttendance != null) {
            existingAttendance.IsPresent = attendanceDto.IsPresent;
        } else {
            _context.Attendances.Add(new Attendance {
                EnrollmentId = enrollmentId, Date = attendanceDto.Date.ToUniversalTime(),
                IsPresent = attendanceDto.IsPresent
            });
        }
        await _context.SaveChangesAsync();
        return Ok("Devamsızlık durumu kaydedildi.");
    }
    
    // --- YARDIMCI METOT ---
    private async Task<int?> GetCurrentTeacherId()
    {
        if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId)) return null;
        var teacher = await _context.Teachers.FirstOrDefaultAsync(t => t.UserId == userId);
        return teacher?.Id;
    }
    
    public class MarkAttendanceDto { public DateTime Date { get; set; } public bool IsPresent { get; set; } }
}