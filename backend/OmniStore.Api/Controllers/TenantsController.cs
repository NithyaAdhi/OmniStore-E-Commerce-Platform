using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using OmniStore.Api.Data;
using OmniStore.Api.DTOs;

namespace OmniStore.Api.Controllers
{
    /// <summary>
    /// Controller for tenant management operations
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class TenantsController : ControllerBase
    {
        private readonly OmniStoreDbContext _context;

        public TenantsController(OmniStoreDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Get current tenant information (requires authentication)
        /// </summary>
        /// <returns>Current tenant details</returns>
        [HttpGet("me")]
        [Authorize]
        public async Task<ActionResult<TenantDto>> GetCurrentTenant()
        {
            try
            {
                var currentTenantId = GetCurrentTenantId();

                var tenant = await _context.Tenants
                    .Where(t => t.Id == currentTenantId)
                    .Select(t => new TenantDto
                    {
                        Id = t.Id,
                        StoreName = t.StoreName,
                        UrlSlug = t.UrlSlug,
                        Description = t.Description,
                        CreatedAt = t.CreatedAt
                    })
                    .FirstOrDefaultAsync();

                if (tenant == null)
                {
                    return NotFound("Tenant not found.");
                }

                return Ok(tenant);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Update current tenant information
        /// </summary>
        /// <param name="updateTenantDto">Updated tenant data</param>
        /// <returns>Updated tenant</returns>
        [HttpPut("me")]
        [Authorize]
        public async Task<ActionResult<TenantDto>> UpdateCurrentTenant(UpdateTenantDto updateTenantDto)
        {
            try
            {
                var currentTenantId = GetCurrentTenantId();

                var tenant = await _context.Tenants.FindAsync(currentTenantId);

                if (tenant == null)
                {
                    return NotFound("Tenant not found.");
                }

                tenant.StoreName = updateTenantDto.StoreName;
                tenant.Description = updateTenantDto.Description;

                await _context.SaveChangesAsync();

                var tenantDto = new TenantDto
                {
                    Id = tenant.Id,
                    StoreName = tenant.StoreName,
                    UrlSlug = tenant.UrlSlug,
                    Description = tenant.Description,
                    CreatedAt = tenant.CreatedAt
                };

                return Ok(tenantDto);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get tenant by URL slug (public endpoint)
        /// </summary>
        /// <param name="urlSlug">URL slug of the tenant</param>
        /// <returns>Tenant information</returns>
        [HttpGet("by-slug/{urlSlug}")]
        public async Task<ActionResult<TenantDto>> GetTenantBySlug(string urlSlug)
        {
            try
            {
                var tenant = await _context.Tenants
                    .Where(t => t.UrlSlug == urlSlug)
                    .Select(t => new TenantDto
                    {
                        Id = t.Id,
                        StoreName = t.StoreName,
                        UrlSlug = t.UrlSlug,
                        Description = t.Description,
                        CreatedAt = t.CreatedAt
                    })
                    .FirstOrDefaultAsync();

                if (tenant == null)
                {
                    return NotFound("Store not found.");
                }

                return Ok(tenant);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Check if URL slug is available
        /// </summary>
        /// <param name="urlSlug">URL slug to check</param>
        /// <returns>Availability status</returns>
        [HttpGet("check-slug/{urlSlug}")]
        public async Task<ActionResult<object>> CheckUrlSlugAvailability(string urlSlug)
        {
            try
            {
                var exists = await _context.Tenants.AnyAsync(t => t.UrlSlug == urlSlug);
                return Ok(new { available = !exists });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get the current tenant ID from the JWT token
        /// </summary>
        /// <returns>Current tenant ID</returns>
        private int GetCurrentTenantId()
        {
            var tenantIdClaim = User.FindFirst("TenantId")?.Value;
            if (string.IsNullOrEmpty(tenantIdClaim) || !int.TryParse(tenantIdClaim, out var tenantId))
            {
                throw new UnauthorizedAccessException("Invalid tenant ID in token.");
            }
            return tenantId;
        }
    }
}