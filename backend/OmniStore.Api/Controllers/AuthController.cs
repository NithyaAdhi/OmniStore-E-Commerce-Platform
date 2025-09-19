using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using OmniStore.Api.Data;
using OmniStore.Api.DTOs;
using OmniStore.Api.Models;

namespace OmniStore.Api.Controllers
{
    /// <summary>
    /// Controller for authentication operations (register, login)
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly SignInManager<ApplicationUser> _signInManager;
        private readonly OmniStoreDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(
            UserManager<ApplicationUser> userManager,
            SignInManager<ApplicationUser> signInManager,
            OmniStoreDbContext context,
            IConfiguration configuration)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _context = context;
            _configuration = configuration;
        }

        /// <summary>
        /// Register a new user and create their tenant store
        /// </summary>
        /// <param name="model">Registration information</param>
        /// <returns>Authentication response with JWT token</returns>
        [HttpPost("register")]
        public async Task<ActionResult<AuthResponseDto>> Register(RegisterDto model)
        {
            try
            {
                // Check if URL slug is already taken
                var existingTenant = await _context.Tenants
                    .FirstOrDefaultAsync(t => t.UrlSlug == model.UrlSlug);

                if (existingTenant != null)
                {
                    return BadRequest("URL slug is already taken. Please choose a different one.");
                }

                // Check if email is already registered
                var existingUser = await _userManager.FindByEmailAsync(model.Email);
                if (existingUser != null)
                {
                    return BadRequest("Email is already registered.");
                }

                using var transaction = await _context.Database.BeginTransactionAsync();

                try
                {
                    // Create the tenant first
                    var tenant = new Tenant
                    {
                        StoreName = model.StoreName,
                        UrlSlug = model.UrlSlug,
                        Description = model.StoreDescription,
                        CreatedAt = DateTime.UtcNow
                    };

                    _context.Tenants.Add(tenant);
                    await _context.SaveChangesAsync();

                    // Create the user
                    var user = new ApplicationUser
                    {
                        UserName = model.Email,
                        Email = model.Email,
                        FirstName = model.FirstName,
                        LastName = model.LastName,
                        TenantId = tenant.Id,
                        CreatedAt = DateTime.UtcNow
                    };

                    var result = await _userManager.CreateAsync(user, model.Password);

                    if (!result.Succeeded)
                    {
                        await transaction.RollbackAsync();
                        var errors = string.Join("; ", result.Errors.Select(e => e.Description));
                        return BadRequest($"User creation failed: {errors}");
                    }

                    await transaction.CommitAsync();

                    // Generate JWT token
                    var token = await GenerateJwtToken(user);

                    var response = new AuthResponseDto
                    {
                        Token = token,
                        User = new UserDto
                        {
                            Id = user.Id,
                            Email = user.Email!,
                            FirstName = user.FirstName,
                            LastName = user.LastName,
                            TenantId = user.TenantId
                        },
                        Tenant = new TenantDto
                        {
                            Id = tenant.Id,
                            StoreName = tenant.StoreName,
                            UrlSlug = tenant.UrlSlug,
                            Description = tenant.Description,
                            CreatedAt = tenant.CreatedAt
                        }
                    };

                    return Ok(response);
                }
                catch
                {
                    await transaction.RollbackAsync();
                    throw;
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Login an existing user
        /// </summary>
        /// <param name="model">Login credentials</param>
        /// <returns>Authentication response with JWT token</returns>
        [HttpPost("login")]
        public async Task<ActionResult<AuthResponseDto>> Login(LoginDto model)
        {
            try
            {
                var user = await _userManager.Users
                    .Include(u => u.Tenant)
                    .FirstOrDefaultAsync(u => u.Email == model.Email);

                if (user == null)
                {
                    return Unauthorized("Invalid email or password.");
                }

                var result = await _signInManager.CheckPasswordSignInAsync(user, model.Password, false);

                if (!result.Succeeded)
                {
                    return Unauthorized("Invalid email or password.");
                }

                var token = await GenerateJwtToken(user);

                var response = new AuthResponseDto
                {
                    Token = token,
                    User = new UserDto
                    {
                        Id = user.Id,
                        Email = user.Email!,
                        FirstName = user.FirstName,
                        LastName = user.LastName,
                        TenantId = user.TenantId
                    },
                    Tenant = new TenantDto
                    {
                        Id = user.Tenant.Id,
                        StoreName = user.Tenant.StoreName,
                        UrlSlug = user.Tenant.UrlSlug,
                        Description = user.Tenant.Description,
                        CreatedAt = user.Tenant.CreatedAt
                    }
                };

                return Ok(response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get current user information
        /// </summary>
        /// <returns>Current user and tenant information</returns>
        [HttpGet("me")]
        [Authorize]
        public async Task<ActionResult<AuthResponseDto>> GetCurrentUser()
        {
            try
            {
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized();
                }

                var user = await _userManager.Users
                    .Include(u => u.Tenant)
                    .FirstOrDefaultAsync(u => u.Id == userId);

                if (user == null)
                {
                    return NotFound("User not found.");
                }

                var response = new AuthResponseDto
                {
                    Token = string.Empty, // Token not needed for this endpoint
                    User = new UserDto
                    {
                        Id = user.Id,
                        Email = user.Email!,
                        FirstName = user.FirstName,
                        LastName = user.LastName,
                        TenantId = user.TenantId
                    },
                    Tenant = new TenantDto
                    {
                        Id = user.Tenant.Id,
                        StoreName = user.Tenant.StoreName,
                        UrlSlug = user.Tenant.UrlSlug,
                        Description = user.Tenant.Description,
                        CreatedAt = user.Tenant.CreatedAt
                    }
                };

                return Ok(response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Generate JWT token for authenticated user
        /// </summary>
        /// <param name="user">The user to generate token for</param>
        /// <returns>JWT token string</returns>
        private async Task<string> GenerateJwtToken(ApplicationUser user)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var secretKey = jwtSettings["SecretKey"]!;
            var issuer = jwtSettings["Issuer"]!;
            var audience = jwtSettings["Audience"]!;
            var expirationMinutes = int.Parse(jwtSettings["ExpirationInMinutes"]!);

            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, user.Id),
                new(ClaimTypes.Email, user.Email!),
                new("TenantId", user.TenantId.ToString()),
                new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var roles = await _userManager.GetRolesAsync(user);
            claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expirationMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}