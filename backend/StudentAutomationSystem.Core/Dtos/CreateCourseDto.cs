using System.ComponentModel.DataAnnotations;

namespace StudentAutomationSystem.Core.Dtos;

public class CreateCourseDto
{
    [Required]
    public string Name { get; set; } = string.Empty;
    [Required]
    public string Code { get; set; } = string.Empty;
    [Required]
    public int TeacherId { get; set; }
}