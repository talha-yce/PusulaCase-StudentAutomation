using System.ComponentModel.DataAnnotations;

namespace StudentAutomationSystem.Core.Dtos;

public class UpdateCourseStatusDto
{
    [Required]
    public string Status { get; set; } = string.Empty;
}