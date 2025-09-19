using System.ComponentModel.DataAnnotations;

namespace OmniStore.Api.DTOs
{
    /// <summary>
    /// DTO for user registration
    /// </summary>
    public class RegisterDto
    {
        /// <summary>
        /// Email address for the new user
        /// </summary>
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        /// <summary>
        /// Password for the new user
        /// </summary>
        [Required]
        [MinLength(6)]
        public string Password { get; set; } = string.Empty;

        /// <summary>
        /// First name of the user
        /// </summary>
        [StringLength(50)]
        public string? FirstName { get; set; }

        /// <summary>
        /// Last name of the user
        /// </summary>
        [StringLength(50)]
        public string? LastName { get; set; }

        /// <summary>
        /// Store name for the new tenant
        /// </summary>
        [Required]
        [StringLength(100)]
        public string StoreName { get; set; } = string.Empty;

        /// <summary>
        /// URL slug for the store
        /// </summary>
        [Required]
        [StringLength(50)]
        [RegularExpression(@"^[a-z0-9-]+$", ErrorMessage = "URL slug can only contain lowercase letters, numbers, and hyphens")]
        public string UrlSlug { get; set; } = string.Empty;

        /// <summary>
        /// Optional store description
        /// </summary>
        [StringLength(500)]
        public string? StoreDescription { get; set; }
    }

    /// <summary>
    /// DTO for user login
    /// </summary>
    public class LoginDto
    {
        /// <summary>
        /// Email address
        /// </summary>
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        /// <summary>
        /// Password
        /// </summary>
        [Required]
        public string Password { get; set; } = string.Empty;
    }

    /// <summary>
    /// DTO for authentication response
    /// </summary>
    public class AuthResponseDto
    {
        /// <summary>
        /// JWT token
        /// </summary>
        public string Token { get; set; } = string.Empty;

        /// <summary>
        /// User information
        /// </summary>
        public UserDto User { get; set; } = null!;

        /// <summary>
        /// Tenant information
        /// </summary>
        public TenantDto Tenant { get; set; } = null!;
    }

    /// <summary>
    /// DTO for user information
    /// </summary>
    public class UserDto
    {
        /// <summary>
        /// User ID
        /// </summary>
        public string Id { get; set; } = string.Empty;

        /// <summary>
        /// Email address
        /// </summary>
        public string Email { get; set; } = string.Empty;

        /// <summary>
        /// First name
        /// </summary>
        public string? FirstName { get; set; }

        /// <summary>
        /// Last name
        /// </summary>
        public string? LastName { get; set; }

        /// <summary>
        /// Tenant ID
        /// </summary>
        public int TenantId { get; set; }
    }
}