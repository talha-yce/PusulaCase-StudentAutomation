using System.ComponentModel.DataAnnotations;

namespace StudentAutomationSystem.Core.Dtos;

public class UpdateGradeDto
{
    [Range(0, 100)]
    public decimal Grade { get; set; }
    
    public string? TeacherComment { get; set; }
}