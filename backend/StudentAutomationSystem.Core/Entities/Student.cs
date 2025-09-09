namespace StudentAutomationSystem.Core.Entities;

/// <summary>
/// Öğrenciye özel bilgileri tutan varlık.
/// Her öğrencinin sisteme giriş yapabilmesi için bir User kaydı bulunur (Bire-bir ilişki).
/// </summary>
public class Student
{
    public int Id { get; set; }
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public string StudentNumber { get; set; }
    public int UserId { get; set; }
    public User User { get; set; }

    public ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
}