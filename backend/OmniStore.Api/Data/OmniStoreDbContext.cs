using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using OmniStore.Api.Models;

namespace OmniStore.Api.Data
{
    /// <summary>
    /// Database context for the OmniStore application with multi-tenant support
    /// </summary>
    public class OmniStoreDbContext : IdentityDbContext<ApplicationUser>
    {
        public OmniStoreDbContext(DbContextOptions<OmniStoreDbContext> options) : base(options)
        {
        }

        /// <summary>
        /// Tenants table
        /// </summary>
        public DbSet<Tenant> Tenants { get; set; }

        /// <summary>
        /// Products table
        /// </summary>
        public DbSet<Product> Products { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Configure Tenant entity
            builder.Entity<Tenant>(entity =>
            {
                entity.HasKey(t => t.Id);
                entity.HasIndex(t => t.UrlSlug).IsUnique();
                entity.Property(t => t.CreatedAt).HasDefaultValueSql("GETUTCDATE()");
            });

            // Configure Product entity
            builder.Entity<Product>(entity =>
            {
                entity.HasKey(p => p.Id);
                entity.Property(p => p.CreatedAt).HasDefaultValueSql("GETUTCDATE()");
                entity.Property(p => p.UpdatedAt).HasDefaultValueSql("GETUTCDATE()");
                
                // Configure relationship with Tenant
                entity.HasOne(p => p.Tenant)
                    .WithMany(t => t.Products)
                    .HasForeignKey(p => p.TenantId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure ApplicationUser entity
            builder.Entity<ApplicationUser>(entity =>
            {
                entity.Property(u => u.CreatedAt).HasDefaultValueSql("GETUTCDATE()");
                
                // Configure relationship with Tenant
                entity.HasOne(u => u.Tenant)
                    .WithMany(t => t.Users)
                    .HasForeignKey(u => u.TenantId)
                    .OnDelete(DeleteBehavior.Restrict); // Don't delete tenant if users exist
            });
        }
    }
}