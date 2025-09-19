using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OmniStore.Api.Models
{
    /// <summary>
    /// Represents a product in a tenant's store
    /// </summary>
    public class Product
    {
        /// <summary>
        /// Unique identifier for the product
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Name of the product
        /// </summary>
        [Required]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Description of the product
        /// </summary>
        [StringLength(1000)]
        public string? Description { get; set; }

        /// <summary>
        /// Price of the product
        /// </summary>
        [Required]
        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; }

        /// <summary>
        /// URL to the product image
        /// </summary>
        [StringLength(500)]
        public string? ImageUrl { get; set; }

        /// <summary>
        /// Foreign key to the tenant who owns this product
        /// </summary>
        [Required]
        public int TenantId { get; set; }

        /// <summary>
        /// When the product was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// When the product was last updated
        /// </summary>
        public DateTime UpdatedAt { get; set; }

        /// <summary>
        /// Navigation property to the tenant
        /// </summary>
        public virtual Tenant Tenant { get; set; } = null!;
    }
}