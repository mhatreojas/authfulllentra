using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AuthController(AppDbContext context)
        {
            _context = context;
        }

        public class LoginRequest
        {
            public required string UserName { get; set; }
            public required string Password { get; set; }
        }

        /// <summary>
        /// POST /api/auth/login
        /// Validates user credentials against the database.
        /// Does NOT return a token — the frontend will acquire the token from Entra ID.
        /// </summary>
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            // 1. Find user in database
            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserName == request.UserName);

            if (user == null)
            {
                return Unauthorized(new { message = "Invalid username or password." });
            }

            // 2. Check if user is active
            if (!user.IsActive)
            {
                return Unauthorized(new { message = "Your account has been deactivated. Contact an administrator." });
            }

            // 3. Verify password with BCrypt
            bool isPasswordValid;
            try
            {
                isPasswordValid = BCrypt.Net.BCrypt.Verify(request.Password, user.Password);
            }
            catch
            {
                isPasswordValid = false;
            }

            if (!isPasswordValid)
            {
                return Unauthorized(new { message = "Invalid username or password." });
            }

            // 4. Return success — frontend will then acquire Entra ID token via MSAL
            return Ok(new
            {
                authenticated = true,
                userName = user.UserName,
                role = user.Role,
                message = "Database authentication successful. Proceed with Entra ID login."
            });
        }

        /// <summary>
        /// POST /api/auth/logout
        /// Client-side logout — just returns success.
        /// </summary>
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            return Ok(new { message = "Logged out successfully." });
        }
    }
}
