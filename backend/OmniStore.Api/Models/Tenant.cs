using System.ComponentModel.DataAnnotations;

namespace OmniStore.Api.Models
{
    /// <summary>
    /// Represents a tenant (store owner) in the multi-tenant system
    /// </summary>
    public class Tenant
    {
        /// <summary>
        /// Unique identifier for the tenant
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Display name of the store
        /// </summary>
        [Required]
        [StringLength(100)]
        public string StoreName { get; set; } = string.Empty;

        /// <summary>
        /// Unique URL slug for the store (e.g., "my-cool-shop")
        /// </summary>
        [Required]
        [StringLength(50)]
        public string UrlSlug { get; set; } = string.Empty;

        /// <summary>
        /// Description of the store
        /// </summary>
        [StringLength(500)]
        public string? Description { get; set; }

        /// <summary>
        /// When the tenant was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Navigation property for products belonging to this tenant
        /// </summary>
        public virtual ICollection<Product> Products { get; set; } = new List<Product>();

        /// <summary>
        /// Navigation property for users belonging to this tenant
        /// </summary>
        public virtual ICollection<ApplicationUser> Users { get; set; } = new List<ApplicationUser>();
    }
}