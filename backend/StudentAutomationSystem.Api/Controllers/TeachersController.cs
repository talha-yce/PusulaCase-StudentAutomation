using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentAutomationSystem.Api.Data;
using StudentAutomationSystem.Core.Dtos;
using StudentAutomationSystem.Core.Entities;

namespace StudentAutomationSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class TeachersController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TeachersController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/teachers
    [HttpGet]
    public async Task<IActionResult> GetAllTeachers()
    {
        var teachers = await _context.Teachers
            .Include(t => t.User)
            .Select(t => new TeacherDto
            {
                Id = t.Id,
                FirstName = t.FirstName,
                LastName = t.LastName,
                Username = t.User.Username
            })
            .ToListAsync();
        
        return Ok(teachers);
    }
    
    // GET: api/teachers/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetTeacherById(int id)
    {
        var teacher = await _context.Teachers
            .Include(t => t.User)
            .Where(t => t.Id == id)
            .Select(t => new TeacherDto
            {
                Id = t.Id,
                FirstName = t.FirstName,
                LastName = t.LastName,
                Username = t.User.Username
            })
            .FirstOrDefaultAsync();

        if (teacher == null)
        {
            return NotFound();
        }

        return Ok(teacher);
    }
    
    // POST: api/teachers
    [HttpPost]
    public async Task<IActionResult> CreateTeacher(CreateTeacherDto createTeacherDto)
    {
        if (await _context.Users.AnyAsync(u => u.Username == createTeacherDto.Username))
        {
            return BadRequest("Bu kullanıcı adı zaten kullanılıyor.");
        }
        
        var newUser = new User
        {
            Username = createTeacherDto.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(createTeacherDto.Password),
            Role = "Teacher"
        };

        var newTeacher = new Teacher
        {
            FirstName = createTeacherDto.FirstName,
            LastName = createTeacherDto.LastName,
            User = newUser
        };

        _context.Teachers.Add(newTeacher);
        await _context.SaveChangesAsync();
        
        var teacherDto = new TeacherDto
        {
            Id = newTeacher.Id,
            FirstName = newTeacher.FirstName,
            LastName = newTeacher.LastName,
            Username = newUser.Username
        };
        
        return CreatedAtAction(nameof(GetTeacherById), new { id = newTeacher.Id }, teacherDto);
    }
    
    // PUT: api/teachers/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTeacher(int id, UpdateTeacherDto updateTeacherDto)
    {
        var teacherToUpdate = await _context.Teachers.FindAsync(id);

        if (teacherToUpdate == null)
        {
            return NotFound();
        }

        teacherToUpdate.FirstName = updateTeacherDto.FirstName;
        teacherToUpdate.LastName = updateTeacherDto.LastName;
        
        await _context.SaveChangesAsync();
        
        return NoContent();
    }
    
    // DELETE: api/teachers/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTeacher(int id)
    {
        var teacherToDelete = await _context.Teachers.FindAsync(id);
        if (teacherToDelete == null)
        {
            return NotFound();
        }

        var userToDelete = await _context.Users.FindAsync(teacherToDelete.UserId);
        if (userToDelete != null)
        {
            _context.Users.Remove(userToDelete);
        }

        _context.Teachers.Remove(teacherToDelete);
        await _context.SaveChangesAsync();
        
        return NoContent();
    }
}