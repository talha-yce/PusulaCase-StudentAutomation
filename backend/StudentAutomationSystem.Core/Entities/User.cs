namespace StudentAutomationSystem.Core.Entities;

/// <summary>
/// Sisteme giriş yapabilen tüm kullanıcı tipleri için temel varlık.
/// Rolüne göre (Admin, Teacher, Student) farklı yetkilere sahip olacaktır.
/// </summary>
public class User
{
    public int Id { get; set; }
    public string Username { get; set; }
    public string PasswordHash { get; set; }
    public string Role { get; set; } 
}