using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;

namespace OmniStore.Api.Models
{
    /// <summary>
    /// Extended IdentityUser with tenant support for multi-tenancy
    /// </summary>
    public class ApplicationUser : IdentityUser
    {
        /// <summary>
        /// Foreign key to the tenant this user belongs to
        /// </summary>
        [Required]
        public int TenantId { get; set; }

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
        /// When the user was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Navigation property to the tenant
        /// </summary>
        public virtual Tenant Tenant { get; set; } = null!;
    }
}