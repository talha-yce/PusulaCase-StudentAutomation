namespace StudentAutomationSystem.Core.Dtos;

public class CourseEnrollmentDto
{
    public int EnrollmentId { get; set; }
    public int StudentId { get; set; }
    public string StudentFullName { get; set; } = string.Empty;
    public decimal? Grade { get; set; }
    public string? TeacherComment { get; set; }
}