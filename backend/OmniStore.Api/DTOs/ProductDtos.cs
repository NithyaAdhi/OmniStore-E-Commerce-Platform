using System.ComponentModel.DataAnnotations;

namespace OmniStore.Api.DTOs
{
    /// <summary>
    /// DTO for product information
    /// </summary>
    public class ProductDto
    {
        /// <summary>
        /// Product ID
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Product name
        /// </summary>
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Product description
        /// </summary>
        public string? Description { get; set; }

        /// <summary>
        /// Product price
        /// </summary>
        public decimal Price { get; set; }

        /// <summary>
        /// Product image URL
        /// </summary>
        public string? ImageUrl { get; set; }

        /// <summary>
        /// Tenant ID
        /// </summary>
        public int TenantId { get; set; }

        /// <summary>
        /// Creation date
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Last updated date
        /// </summary>
        public DateTime UpdatedAt { get; set; }
    }

    /// <summary>
    /// DTO for creating a product
    /// </summary>
    public class CreateProductDto
    {
        /// <summary>
        /// Product name
        /// </summary>
        [Required]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Product description
        /// </summary>
        [StringLength(1000)]
        public string? Description { get; set; }

        /// <summary>
        /// Product price
        /// </summary>
        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Price must be greater than 0")]
        public decimal Price { get; set; }

        /// <summary>
        /// Product image URL
        /// </summary>
        [StringLength(500)]
        [Url(ErrorMessage = "Please provide a valid URL")]
        public string? ImageUrl { get; set; }
    }

    /// <summary>
    /// DTO for updating a product
    /// </summary>
    public class UpdateProductDto
    {
        /// <summary>
        /// Product name
        /// </summary>
        [Required]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Product description
        /// </summary>
        [StringLength(1000)]
        public string? Description { get; set; }

        /// <summary>
        /// Product price
        /// </summary>
        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Price must be greater than 0")]
        public decimal Price { get; set; }

        /// <summary>
        /// Product image URL
        /// </summary>
        [StringLength(500)]
        [Url(ErrorMessage = "Please provide a valid URL")]
        public string? ImageUrl { get; set; }
    }

    /// <summary>
    /// DTO for public product view (without sensitive tenant information)
    /// </summary>
    public class PublicProductDto
    {
        /// <summary>
        /// Product ID
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Product name
        /// </summary>
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Product description
        /// </summary>
        public string? Description { get; set; }

        /// <summary>
        /// Product price
        /// </summary>
        public decimal Price { get; set; }

        /// <summary>
        /// Product image URL
        /// </summary>
        public string? ImageUrl { get; set; }
    }
}