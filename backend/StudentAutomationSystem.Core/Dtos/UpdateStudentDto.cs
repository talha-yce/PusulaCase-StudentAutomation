using System.ComponentModel.DataAnnotations;

namespace StudentAutomationSystem.Core.Dtos;

public class UpdateStudentDto
{
    [Required]
    public string FirstName { get; set; } = string.Empty;
    [Required]
    public string LastName { get; set; } = string.Empty;
    [Required]
    public string StudentNumber { get; set; } = string.Empty;
}