namespace StudentAutomationSystem.Core.Entities;

/// <summary>
/// Belirli bir derse kaydı (Enrollment) için devamsızlık kaydını tutar.
/// </summary>
public class Attendance
{
    public int Id { get; set; }
    public DateTime Date { get; set; }
    public bool IsPresent { get; set; }

    public int EnrollmentId { get; set; }
    public Enrollment Enrollment { get; set; }
}