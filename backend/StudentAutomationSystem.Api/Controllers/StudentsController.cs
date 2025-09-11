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
public class StudentsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public StudentsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/students
    [HttpGet]
    [Authorize(Roles = "Admin,Teacher")]
    public async Task<IActionResult> GetAllStudents()
    {
        var students = await _context.Students
            .Include(s => s.User)
            .Select(s => new StudentDto
            {
                Id = s.Id,
                FirstName = s.FirstName,
                LastName = s.LastName,
                StudentNumber = s.StudentNumber,
                Username = s.User.Username
            })
            .ToListAsync();

        return Ok(students);
    }

    // GET: api/students/{id}
    [HttpGet("{id}")]
    [Authorize(Roles = "Admin,Teacher")]
    public async Task<IActionResult> GetStudentById(int id)
    {
        var student = await _context.Students
            .Include(s => s.User)
            .Where(s => s.Id == id)
            .Select(s => new StudentDto
            {
                Id = s.Id,
                FirstName = s.FirstName,
                LastName = s.LastName,
                StudentNumber = s.StudentNumber,
                Username = s.User.Username
            })
            .FirstOrDefaultAsync();

        if (student == null)
        {
            return NotFound();
        }

        return Ok(student);
    }

    // POST: api/students
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateStudent(CreateStudentDto createStudentDto)
    {
        if (await _context.Users.AnyAsync(u => u.Username == createStudentDto.Username))
        {
            return BadRequest("Bu kullanıcı adı zaten kullanılıyor.");
        }

        var newUser = new User
        {
            Username = createStudentDto.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(createStudentDto.Password),
            Role = "Student"
        };

        var newStudent = new Student
        {
            FirstName = createStudentDto.FirstName,
            LastName = createStudentDto.LastName,
            StudentNumber = createStudentDto.StudentNumber,
            User = newUser
        };

        _context.Students.Add(newStudent);
        await _context.SaveChangesAsync();

        var studentDto = new StudentDto
        {
            Id = newStudent.Id,
            FirstName = newStudent.FirstName,
            LastName = newStudent.LastName,
            StudentNumber = newStudent.StudentNumber,
            Username = newUser.Username
        };

        return CreatedAtAction(nameof(GetStudentById), new { id = newStudent.Id }, studentDto);
    }

    // PUT: api/students/{id}
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Teacher")]
    public async Task<IActionResult> UpdateStudent(int id, UpdateStudentDto updateStudentDto)
    {
        var studentToUpdate = await _context.Students.FindAsync(id);

        if (studentToUpdate == null)
        {
            return NotFound();
        }

        studentToUpdate.FirstName = updateStudentDto.FirstName;
        studentToUpdate.LastName = updateStudentDto.LastName;
        studentToUpdate.StudentNumber = updateStudentDto.StudentNumber;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/students/{id}
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteStudent(int id)
    {
        var studentToDelete = await _context.Students.FindAsync(id);
        if (studentToDelete == null)
        {
            return NotFound();
        }

        var userToDelete = await _context.Users.FindAsync(studentToDelete.UserId);
        if (userToDelete != null)
        {
            _context.Users.Remove(userToDelete);
        }

        _context.Students.Remove(studentToDelete);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpGet("my-grades")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetMyGrades()
    {
        if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
        {
            return Unauthorized();
        }

        var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);
        if (student == null)
        {
            return NotFound("Öğrenci bilgisi bulunamadı.");
        }

        var myGrades = await _context.Enrollments
            .Where(e => e.StudentId == student.Id)
            .Include(e => e.Course)
            .Select(e => new
            {
                CourseName = e.Course.Name,
                CourseCode = e.Course.Code,
                Grade = e.Grade,
                TeacherComment = e.TeacherComment
            })
            .ToListAsync();

        return Ok(myGrades);
    }

    [HttpGet("my-attendances")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetMyAttendances()
    {
        if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
        {
            return Unauthorized();
        }
        
        var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);
        if (student == null)
        {
            return NotFound("Öğrenci bilgisi bulunamadı.");
        }

        var attendances = await _context.Attendances
            .Include(a => a.Enrollment)
                .ThenInclude(e => e.Course)
            .Where(a => a.Enrollment.StudentId == student.Id)
            .Select(a => new 
            {
                CourseName = a.Enrollment.Course.Name,
                Date = a.Date,
                IsPresent = a.IsPresent
            })
            .OrderByDescending(a => a.Date)
            .ToListAsync();
            
        return Ok(attendances);
    }

}