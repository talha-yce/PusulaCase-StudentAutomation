using System.ComponentModel.DataAnnotations;

namespace StudentAutomationSystem.Core.Dtos;

public class UpdateTeacherDto
{
    [Required]
    public string FirstName { get; set; } = string.Empty;
    
    [Required]
    public string LastName { get; set; } = string.Empty;
}