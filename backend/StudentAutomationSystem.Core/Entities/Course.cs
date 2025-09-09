namespace StudentAutomationSystem.Core.Entities;

/// <summary>
/// Sistemdeki dersleri temsil eden varlık.
/// Her ders bir öğretmen tarafından verilir (Bire-çok ilişki).
/// </summary>
public class Course
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string Code { get; set; }
    public string Status { get; set; } 

    public int TeacherId { get; set; }
    public Teacher Teacher { get; set; }

    public ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
}