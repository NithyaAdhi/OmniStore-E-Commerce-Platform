using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OmniStore.Api.Data;
using OmniStore.Api.DTOs;

namespace OmniStore.Api.Controllers
{
    /// <summary>
    /// Controller for public access to store data (no authentication required)
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class PublicController : ControllerBase
    {
        private readonly OmniStoreDbContext _context;

        public PublicController(OmniStoreDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Get all products for a specific store by URL slug
        /// </summary>
        /// <param name="urlSlug">Store URL slug</param>
        /// <returns>List of products in the store</returns>
        [HttpGet("stores/{urlSlug}/products")]
        public async Task<ActionResult<object>> GetStoreProducts(string urlSlug)
        {
            try
            {
                var tenant = await _context.Tenants
                    .FirstOrDefaultAsync(t => t.UrlSlug == urlSlug);

                if (tenant == null)
                {
                    return NotFound("Store not found.");
                }

                var products = await _context.Products
                    .Where(p => p.TenantId == tenant.Id)
                    .Select(p => new PublicProductDto
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Description = p.Description,
                        Price = p.Price,
                        ImageUrl = p.ImageUrl
                    })
                    .ToListAsync();

                var storeInfo = new TenantDto
                {
                    Id = tenant.Id,
                    StoreName = tenant.StoreName,
                    UrlSlug = tenant.UrlSlug,
                    Description = tenant.Description,
                    CreatedAt = tenant.CreatedAt
                };

                var result = new
                {
                    Store = storeInfo,
                    Products = products
                };

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get a specific product from a store by URL slug and product ID
        /// </summary>
        /// <param name="urlSlug">Store URL slug</param>
        /// <param name="productId">Product ID</param>
        /// <returns>Product details</returns>
        [HttpGet("stores/{urlSlug}/products/{productId}")]
        public async Task<ActionResult<object>> GetStoreProduct(string urlSlug, int productId)
        {
            try
            {
                var tenant = await _context.Tenants
                    .FirstOrDefaultAsync(t => t.UrlSlug == urlSlug);

                if (tenant == null)
                {
                    return NotFound("Store not found.");
                }

                var product = await _context.Products
                    .Where(p => p.Id == productId && p.TenantId == tenant.Id)
                    .Select(p => new PublicProductDto
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Description = p.Description,
                        Price = p.Price,
                        ImageUrl = p.ImageUrl
                    })
                    .FirstOrDefaultAsync();

                if (product == null)
                {
                    return NotFound("Product not found in this store.");
                }

                var storeInfo = new TenantDto
                {
                    Id = tenant.Id,
                    StoreName = tenant.StoreName,
                    UrlSlug = tenant.UrlSlug,
                    Description = tenant.Description,
                    CreatedAt = tenant.CreatedAt
                };

                var result = new
                {
                    Store = storeInfo,
                    Product = product
                };

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get store information by URL slug
        /// </summary>
        /// <param name="urlSlug">Store URL slug</param>
        /// <returns>Store information</returns>
        [HttpGet("stores/{urlSlug}")]
        public async Task<ActionResult<TenantDto>> GetStoreInfo(string urlSlug)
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
    }
}