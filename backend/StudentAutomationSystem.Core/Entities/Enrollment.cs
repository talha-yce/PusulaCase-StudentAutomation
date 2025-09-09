namespace StudentAutomationSystem.Core.Entities;

/// <summary>
/// Bir öğrencinin bir derse kaydını temsil eder (Çoka-çok ilişki tablosu).
/// Bu kayıt üzerinden not ve devamsızlık bilgileri de tutulur.
/// </summary>
public class Enrollment
{
    public int Id { get; set; }

    public int StudentId { get; set; }
    public Student Student { get; set; }

    public int CourseId { get; set; }
    public Course Course { get; set; }

    public decimal? Grade { get; set; } 
    public string? TeacherComment { get; set; } 
    
    public ICollection<Attendance> Attendances { get; set; } = new List<Attendance>();
}