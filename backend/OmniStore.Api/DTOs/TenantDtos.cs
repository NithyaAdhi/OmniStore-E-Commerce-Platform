using System.ComponentModel.DataAnnotations;

namespace OmniStore.Api.DTOs
{
    /// <summary>
    /// DTO for tenant information
    /// </summary>
    public class TenantDto
    {
        /// <summary>
        /// Tenant ID
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Store name
        /// </summary>
        public string StoreName { get; set; } = string.Empty;

        /// <summary>
        /// URL slug
        /// </summary>
        public string UrlSlug { get; set; } = string.Empty;

        /// <summary>
        /// Store description
        /// </summary>
        public string? Description { get; set; }

        /// <summary>
        /// Creation date
        /// </summary>
        public DateTime CreatedAt { get; set; }
    }

    /// <summary>
    /// DTO for creating or updating a tenant
    /// </summary>
    public class CreateTenantDto
    {
        /// <summary>
        /// Store name
        /// </summary>
        [Required]
        [StringLength(100)]
        public string StoreName { get; set; } = string.Empty;

        /// <summary>
        /// URL slug
        /// </summary>
        [Required]
        [StringLength(50)]
        [RegularExpression(@"^[a-z0-9-]+$", ErrorMessage = "URL slug can only contain lowercase letters, numbers, and hyphens")]
        public string UrlSlug { get; set; } = string.Empty;

        /// <summary>
        /// Store description
        /// </summary>
        [StringLength(500)]
        public string? Description { get; set; }
    }

    /// <summary>
    /// DTO for updating tenant information
    /// </summary>
    public class UpdateTenantDto
    {
        /// <summary>
        /// Store name
        /// </summary>
        [Required]
        [StringLength(100)]
        public string StoreName { get; set; } = string.Empty;

        /// <summary>
        /// Store description
        /// </summary>
        [StringLength(500)]
        public string? Description { get; set; }
    }
}