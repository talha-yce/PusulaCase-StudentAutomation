using StudentAutomationSystem.Core.Dtos;
using StudentAutomationSystem.Core.Entities;

namespace StudentAutomationSystem.Api.Services;

public interface IAuthService
{
    Task<User> RegisterAsync(RegisterDto registerDto, string role);
    Task<string> LoginAsync(LoginDto loginDto);
}