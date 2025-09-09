namespace StudentAutomationSystem.Core.Entities;

/// <summary>
/// Öğretmene özel bilgileri tutan varlık.
/// Her öğretmenin sisteme giriş yapabilmesi için bir User kaydı bulunur (Bire-bir ilişki).
/// </summary>
public class Teacher
{
    public int Id { get; set; }
    public string FirstName { get; set; }
    public string LastName { get; set; }

    public int UserId { get; set; }
    public User User { get; set; }

    public ICollection<Course> Courses { get; set; } = new List<Course>();
}