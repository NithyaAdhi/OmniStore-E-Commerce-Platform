# OmniStore Backend Implementation Guide

## Backend Architecture Overview

This document provides detailed information about the backend implementation of the OmniStore e-commerce platform.

## Project Setup

### Prerequisites
- .NET 9 SDK
- SQL Server (or SQL Server Express)
- Visual Studio 2022 or newer (or Visual Studio Code with C# extensions)

### Installation
```bash
# Clone the repository
git clone <repository-url>

# Navigate to backend directory
cd backend

# Restore dependencies
dotnet restore

# Apply database migrations
dotnet ef database update
```

### Running the Application
```bash
# Start the backend server
dotnet run

# The API will be available at http://localhost:5000
```

## Project Structure

```
backend/
├── Controllers/
│   ├── AuthController.cs
│   ├── ProductsController.cs
│   ├── CategoriesController.cs
│   ├── OrdersController.cs
│   └── ...
├── Data/
│   ├── ApplicationDbContext.cs
│   ├── Migrations/
│   └── Repositories/
│       ├── ProductRepository.cs
│       ├── OrderRepository.cs
│       └── ...
├── Models/
│   ├── Product.cs
│   ├── Category.cs
│   ├── Order.cs
│   ├── User.cs
│   └── ...
├── DTOs/
│   ├── ProductDto.cs
│   ├── OrderDto.cs
│   ├── LoginDto.cs
│   └── ...
├── Services/
│   ├── AuthService.cs
│   ├── ProductService.cs
│   ├── OrderService.cs
│   └── ...
├── Middleware/
│   ├── ErrorHandlingMiddleware.cs
│   └── ...
├── appsettings.json
├── appsettings.Development.json
├── Program.cs
└── OmniStore.csproj
```

## Key Components and Features

### Entity Models

#### Product.cs
```csharp
using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OmniStore.Models
{
    public class Product
    {
        [Key]
        public int Id { get; set; }
        
        [Required, MaxLength(100)]
        public string Name { get; set; }
        
        [MaxLength(500)]
        public string Description { get; set; }
        
        [Required, Column(TypeName = "decimal(18, 2)")]
        public decimal Price { get; set; }
        
        public int? Discount { get; set; }
        
        public string ImageUrl { get; set; }
        
        public bool InStock { get; set; } = true;
        
        [Required]
        public int CategoryId { get; set; }
        
        public Category Category { get; set; }
        
        [Required]
        public int StoreId { get; set; }
        
        public Store Store { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime? UpdatedAt { get; set; }
    }
}
```

#### Order.cs
```csharp
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OmniStore.Models
{
    public class Order
    {
        [Key]
        public int Id { get; set; }
        
        [Required]
        public string UserId { get; set; }
        
        public ApplicationUser User { get; set; }
        
        [Required, Column(TypeName = "decimal(18, 2)")]
        public decimal Total { get; set; }
        
        [Required, MaxLength(50)]
        public string PaymentMethod { get; set; }
        
        [Required, MaxLength(500)]
        public string ShippingAddress { get; set; }
        
        [Required, MaxLength(20)]
        public string Status { get; set; } = "Pending";
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime? UpdatedAt { get; set; }
        
        public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    }
    
    public class OrderItem
    {
        [Key]
        public int Id { get; set; }
        
        [Required]
        public int OrderId { get; set; }
        
        public Order Order { get; set; }
        
        [Required]
        public int ProductId { get; set; }
        
        public Product Product { get; set; }
        
        [Required]
        public int Quantity { get; set; }
        
        [Required, Column(TypeName = "decimal(18, 2)")]
        public decimal Price { get; set; }
    }
}
```

#### ApplicationUser.cs
```csharp
using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;

namespace OmniStore.Models
{
    public class ApplicationUser : IdentityUser
    {
        [PersonalData]
        public string Name { get; set; }
        
        [PersonalData]
        public string Address { get; set; }
        
        public bool IsStoreOwner { get; set; } = false;
        
        public int? StoreId { get; set; }
        
        public Store Store { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public virtual ICollection<Order> Orders { get; set; } = new List<Order>();
    }
}
```

### Data Access

#### ApplicationDbContext.cs
```csharp
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using OmniStore.Models;

namespace OmniStore.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }
        
        public DbSet<Product> Products { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Store> Stores { get; set; }
        
        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);
            
            // Configure relationships and constraints
            builder.Entity<Product>()
                .HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
                
            builder.Entity<Product>()
                .HasOne(p => p.Store)
                .WithMany(s => s.Products)
                .HasForeignKey(p => p.StoreId)
                .OnDelete(DeleteBehavior.Restrict);
                
            builder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.OrderItems)
                .HasForeignKey(oi => oi.OrderId);
                
            builder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany()
                .HasForeignKey(oi => oi.ProductId)
                .OnDelete(DeleteBehavior.Restrict);
                
            builder.Entity<Order>()
                .HasOne(o => o.User)
                .WithMany(u => u.Orders)
                .HasForeignKey(o => o.UserId);
                
            // Seed initial data
            SeedData(builder);
        }
        
        private void SeedData(ModelBuilder builder)
        {
            // Seed categories
            builder.Entity<Category>().HasData(
                new Category { Id = 1, Name = "Electronics" },
                new Category { Id = 2, Name = "Clothing" },
                new Category { Id = 3, Name = "Books" },
                new Category { Id = 4, Name = "Home & Kitchen" }
            );
            
            // More seed data can be added here
        }
    }
}
```

### Repository Pattern Implementation

#### IProductRepository.cs
```csharp
using OmniStore.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace OmniStore.Data.Repositories
{
    public interface IProductRepository
    {
        Task<IEnumerable<Product>> GetAllAsync(string searchTerm = null, int? categoryId = null);
        Task<Product> GetByIdAsync(int id);
        Task<Product> CreateAsync(Product product);
        Task<Product> UpdateAsync(Product product);
        Task<bool> DeleteAsync(int id);
    }
}
```

#### ProductRepository.cs
```csharp
using Microsoft.EntityFrameworkCore;
using OmniStore.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace OmniStore.Data.Repositories
{
    public class ProductRepository : IProductRepository
    {
        private readonly ApplicationDbContext _context;
        
        public ProductRepository(ApplicationDbContext context)
        {
            _context = context;
        }
        
        public async Task<IEnumerable<Product>> GetAllAsync(string searchTerm = null, int? categoryId = null)
        {
            var query = _context.Products
                .Include(p => p.Category)
                .AsQueryable();
                
            if (!string.IsNullOrEmpty(searchTerm))
            {
                query = query.Where(p => 
                    p.Name.Contains(searchTerm) || 
                    p.Description.Contains(searchTerm));
            }
            
            if (categoryId.HasValue)
            {
                query = query.Where(p => p.CategoryId == categoryId.Value);
            }
            
            return await query.ToListAsync();
        }
        
        public async Task<Product> GetByIdAsync(int id)
        {
            return await _context.Products
                .Include(p => p.Category)
                .FirstOrDefaultAsync(p => p.Id == id);
        }
        
        public async Task<Product> CreateAsync(Product product)
        {
            _context.Products.Add(product);
            await _context.SaveChangesAsync();
            return product;
        }
        
        public async Task<Product> UpdateAsync(Product product)
        {
            product.UpdatedAt = DateTime.UtcNow;
            _context.Products.Update(product);
            await _context.SaveChangesAsync();
            return product;
        }
        
        public async Task<bool> DeleteAsync(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
                return false;
                
            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
```

### DTOs (Data Transfer Objects)

#### ProductDto.cs
```csharp
using System;

namespace OmniStore.DTOs
{
    public class ProductDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }
        public int? Discount { get; set; }
        public string ImageUrl { get; set; }
        public bool InStock { get; set; }
        public int CategoryId { get; set; }
        public string CategoryName { get; set; }
        public int StoreId { get; set; }
        public string StoreName { get; set; }
    }
    
    public class CreateProductDto
    {
        public string Name { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }
        public int? Discount { get; set; }
        public string ImageUrl { get; set; }
        public bool InStock { get; set; }
        public int CategoryId { get; set; }
    }
    
    public class UpdateProductDto
    {
        public string Name { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }
        public int? Discount { get; set; }
        public string ImageUrl { get; set; }
        public bool InStock { get; set; }
        public int CategoryId { get; set; }
    }
}
```

#### OrderDto.cs
```csharp
using System;
using System.Collections.Generic;

namespace OmniStore.DTOs
{
    public class OrderDto
    {
        public int Id { get; set; }
        public decimal Total { get; set; }
        public string PaymentMethod { get; set; }
        public string ShippingAddress { get; set; }
        public string Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public IEnumerable<OrderItemDto> Items { get; set; }
    }
    
    public class OrderItemDto
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public decimal Price { get; set; }
        public int Quantity { get; set; }
    }
    
    public class CreateOrderDto
    {
        public decimal Total { get; set; }
        public string PaymentMethod { get; set; }
        public string ShippingAddress { get; set; }
        public IEnumerable<CreateOrderItemDto> Items { get; set; }
    }
    
    public class CreateOrderItemDto
    {
        public int ProductId { get; set; }
        public decimal Price { get; set; }
        public int Quantity { get; set; }
    }
}
```

### Controllers

#### AuthController.cs
```csharp
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using OmniStore.DTOs;
using OmniStore.Models;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace OmniStore.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly SignInManager<ApplicationUser> _signInManager;
        private readonly IConfiguration _configuration;
        
        public AuthController(
            UserManager<ApplicationUser> userManager,
            SignInManager<ApplicationUser> signInManager,
            IConfiguration configuration)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _configuration = configuration;
        }
        
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            var user = new ApplicationUser
            {
                UserName = model.Email,
                Email = model.Email,
                Name = model.Name
            };
            
            var result = await _userManager.CreateAsync(user, model.Password);
            
            if (!result.Succeeded)
                return BadRequest(result.Errors);
                
            await _userManager.AddToRoleAsync(user, "Customer");
            
            return Ok(new { token = GenerateJwtToken(user) });
        }
        
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            var user = await _userManager.FindByEmailAsync(model.Email);
            
            if (user == null)
                return Unauthorized(new { message = "Invalid email or password" });
                
            var result = await _signInManager.CheckPasswordSignInAsync(user, model.Password, false);
            
            if (!result.Succeeded)
                return Unauthorized(new { message = "Invalid email or password" });
                
            return Ok(new 
            { 
                token = GenerateJwtToken(user),
                user = new
                {
                    id = user.Id,
                    name = user.Name,
                    email = user.Email,
                    isStoreOwner = user.IsStoreOwner
                }
            });
        }
        
        private string GenerateJwtToken(ApplicationUser user)
        {
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Email),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(ClaimTypes.NameIdentifier, user.Id)
            };
            
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var expires = DateTime.Now.AddDays(7);
            
            var token = new JwtSecurityToken(
                _configuration["Jwt:Issuer"],
                _configuration["Jwt:Audience"],
                claims,
                expires: expires,
                signingCredentials: creds
            );
            
            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
```

#### ProductsController.cs
```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OmniStore.DTOs;
using OmniStore.Models;
using OmniStore.Services;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace OmniStore.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;
        
        public ProductsController(IProductService productService)
        {
            _productService = productService;
        }
        
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetProducts(
            [FromQuery] string search = null, 
            [FromQuery] int? category = null)
        {
            var products = await _productService.GetAllProductsAsync(search, category);
            return Ok(products);
        }
        
        [HttpGet("{id}")]
        public async Task<ActionResult<ProductDto>> GetProduct(int id)
        {
            var product = await _productService.GetProductByIdAsync(id);
            
            if (product == null)
                return NotFound();
                
            return Ok(product);
        }
        
        [HttpPost]
        [Authorize(Roles = "StoreOwner,Admin")]
        public async Task<ActionResult<ProductDto>> CreateProduct(CreateProductDto productDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            var product = await _productService.CreateProductAsync(productDto);
            
            return CreatedAtAction(
                nameof(GetProduct), 
                new { id = product.Id }, 
                product);
        }
        
        [HttpPut("{id}")]
        [Authorize(Roles = "StoreOwner,Admin")]
        public async Task<IActionResult> UpdateProduct(int id, UpdateProductDto productDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            var result = await _productService.UpdateProductAsync(id, productDto);
            
            if (result == null)
                return NotFound();
                
            return NoContent();
        }
        
        [HttpDelete("{id}")]
        [Authorize(Roles = "StoreOwner,Admin")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var result = await _productService.DeleteProductAsync(id);
            
            if (!result)
                return NotFound();
                
            return NoContent();
        }
    }
}
```

#### OrdersController.cs
```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OmniStore.DTOs;
using OmniStore.Services;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;

namespace OmniStore.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orderService;
        
        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }
        
        [HttpGet]
        public async Task<ActionResult<IEnumerable<OrderDto>>> GetOrders()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var orders = await _orderService.GetUserOrdersAsync(userId);
            return Ok(orders);
        }
        
        [HttpGet("{id}")]
        public async Task<ActionResult<OrderDto>> GetOrder(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var order = await _orderService.GetOrderByIdAsync(id, userId);
            
            if (order == null)
                return NotFound();
                
            return Ok(order);
        }
        
        [HttpPost]
        public async Task<ActionResult<OrderDto>> CreateOrder(CreateOrderDto orderDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var order = await _orderService.CreateOrderAsync(orderDto, userId);
            
            return CreatedAtAction(
                nameof(GetOrder), 
                new { id = order.Id }, 
                order);
        }
        
        [HttpPut("{id}/cancel")]
        public async Task<IActionResult> CancelOrder(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var result = await _orderService.CancelOrderAsync(id, userId);
            
            if (!result)
                return NotFound();
                
            return NoContent();
        }
    }
}
```

### Services

#### IProductService.cs
```csharp
using OmniStore.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace OmniStore.Services
{
    public interface IProductService
    {
        Task<IEnumerable<ProductDto>> GetAllProductsAsync(string searchTerm = null, int? categoryId = null);
        Task<ProductDto> GetProductByIdAsync(int id);
        Task<ProductDto> CreateProductAsync(CreateProductDto productDto);
        Task<ProductDto> UpdateProductAsync(int id, UpdateProductDto productDto);
        Task<bool> DeleteProductAsync(int id);
    }
}
```

#### ProductService.cs
```csharp
using AutoMapper;
using Microsoft.AspNetCore.Http;
using OmniStore.Data.Repositories;
using OmniStore.DTOs;
using OmniStore.Models;
using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;

namespace OmniStore.Services
{
    public class ProductService : IProductService
    {
        private readonly IProductRepository _productRepository;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IMapper _mapper;
        
        public ProductService(
            IProductRepository productRepository,
            IHttpContextAccessor httpContextAccessor,
            IMapper mapper)
        {
            _productRepository = productRepository;
            _httpContextAccessor = httpContextAccessor;
            _mapper = mapper;
        }
        
        public async Task<IEnumerable<ProductDto>> GetAllProductsAsync(string searchTerm = null, int? categoryId = null)
        {
            var products = await _productRepository.GetAllAsync(searchTerm, categoryId);
            return _mapper.Map<IEnumerable<ProductDto>>(products);
        }
        
        public async Task<ProductDto> GetProductByIdAsync(int id)
        {
            var product = await _productRepository.GetByIdAsync(id);
            
            if (product == null)
                return null;
                
            return _mapper.Map<ProductDto>(product);
        }
        
        public async Task<ProductDto> CreateProductAsync(CreateProductDto productDto)
        {
            var userId = _httpContextAccessor.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);
            
            // Logic to get user's store ID would be added here
            var storeId = 1; // Placeholder
            
            var product = _mapper.Map<Product>(productDto);
            product.StoreId = storeId;
            
            var createdProduct = await _productRepository.CreateAsync(product);
            return _mapper.Map<ProductDto>(createdProduct);
        }
        
        public async Task<ProductDto> UpdateProductAsync(int id, UpdateProductDto productDto)
        {
            var product = await _productRepository.GetByIdAsync(id);
            
            if (product == null)
                return null;
                
            // Verify owner
            var userId = _httpContextAccessor.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);
            
            // Authorization logic would be added here
            
            _mapper.Map(productDto, product);
            
            var updatedProduct = await _productRepository.UpdateAsync(product);
            return _mapper.Map<ProductDto>(updatedProduct);
        }
        
        public async Task<bool> DeleteProductAsync(int id)
        {
            var product = await _productRepository.GetByIdAsync(id);
            
            if (product == null)
                return false;
                
            // Verify owner
            var userId = _httpContextAccessor.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);
            
            // Authorization logic would be added here
            
            return await _productRepository.DeleteAsync(id);
        }
    }
}
```

### Program.cs (Application Configuration)

```csharp
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using OmniStore.Data;
using OmniStore.Data.Repositories;
using OmniStore.Models;
using OmniStore.Services;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container

// Database
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Identity
builder.Services.AddIdentity<ApplicationUser, IdentityRole>()
    .AddEntityFrameworkStores<ApplicationDbContext>()
    .AddDefaultTokenProviders();

// Authentication
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]))
    };
});

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// AutoMapper
builder.Services.AddAutoMapper(typeof(Program));

// HTTP Context Accessor
builder.Services.AddHttpContextAccessor();

// Repositories
builder.Services.AddScoped<IProductRepository, ProductRepository>();
builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();

// Services
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<ICategoryService, CategoryService>();
builder.Services.AddScoped<IOrderService, OrderService>();

// Add controllers
builder.Services.AddControllers();

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors("AllowFrontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Initialize roles
using (var scope = app.Services.CreateScope())
{
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    var roles = new[] { "Admin", "StoreOwner", "Customer" };
    
    foreach (var role in roles)
    {
        if (!await roleManager.RoleExistsAsync(role))
        {
            await roleManager.CreateAsync(new IdentityRole(role));
        }
    }
}

app.Run();
```

### Authentication Flow

The backend uses JWT (JSON Web Token) authentication for secure API access:

1. **Registration**: Users register with email, password, and name
2. **Login**: Users login with email and password
3. **Token Generation**: Server validates credentials and generates a JWT token
4. **Token Usage**: Client includes token in Authorization header for subsequent requests
5. **Token Validation**: Server validates token for protected endpoints
6. **Role-Based Authorization**: Different endpoints are protected based on user roles (Admin, StoreOwner, Customer)

Example JWT configuration in `appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=OmniStore;Trusted_Connection=True;MultipleActiveResultSets=true"
  },
  "Jwt": {
    "Key": "YourSuperSecretKeyThatShouldBeAtLeast32CharactersLong",
    "Issuer": "https://localhost:5000",
    "Audience": "https://localhost:5000",
    "DurationInDays": 7
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token

### Products
- `GET /api/products` - Get all products (with optional search and category filters)
- `GET /api/products/{id}` - Get product by ID
- `POST /api/products` - Create a new product (StoreOwner, Admin)
- `PUT /api/products/{id}` - Update an existing product (StoreOwner, Admin)
- `DELETE /api/products/{id}` - Delete a product (StoreOwner, Admin)

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/{id}` - Get category by ID
- `POST /api/categories` - Create a new category (Admin)
- `PUT /api/categories/{id}` - Update an existing category (Admin)
- `DELETE /api/categories/{id}` - Delete a category (Admin)

### Orders
- `GET /api/orders` - Get all orders for the current user
- `GET /api/orders/{id}` - Get order by ID
- `POST /api/orders` - Create a new order
- `PUT /api/orders/{id}/cancel` - Cancel an order

## Database Migrations

Entity Framework Core Code-First approach is used for database migrations:

```bash
# Add a new migration
dotnet ef migrations add MigrationName

# Update database with latest migrations
dotnet ef database update
```

## Error Handling Middleware

```csharp
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using System;
using System.Net;
using System.Text.Json;
using System.Threading.Tasks;

namespace OmniStore.Middleware
{
    public class ErrorHandlingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ErrorHandlingMiddleware> _logger;

        public ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An unhandled exception occurred");
                await HandleExceptionAsync(context, ex);
            }
        }

        private static async Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            context.Response.ContentType = "application/json";
            
            var statusCode = exception switch
            {
                UnauthorizedAccessException => HttpStatusCode.Unauthorized,
                KeyNotFoundException => HttpStatusCode.NotFound,
                ArgumentException => HttpStatusCode.BadRequest,
                _ => HttpStatusCode.InternalServerError
            };

            context.Response.StatusCode = (int)statusCode;

            var response = new
            {
                status = statusCode.ToString(),
                message = exception.Message
            };

            await context.Response.WriteAsync(JsonSerializer.Serialize(response));
        }
    }
}
```

## Unit Testing

### Repository Tests
```csharp
using Microsoft.EntityFrameworkCore;
using OmniStore.Data;
using OmniStore.Data.Repositories;
using OmniStore.Models;
using System;
using System.Linq;
using System.Threading.Tasks;
using Xunit;

namespace OmniStore.Tests.Repositories
{
    public class ProductRepositoryTests
    {
        private ApplicationDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;
                
            var context = new ApplicationDbContext(options);
            SeedTestData(context);
            return context;
        }
        
        private void SeedTestData(ApplicationDbContext context)
        {
            // Add test categories
            var category = new Category { Id = 1, Name = "TestCategory" };
            context.Categories.Add(category);
            
            // Add test store
            var store = new Store { Id = 1, Name = "TestStore" };
            context.Stores.Add(store);
            
            // Add test products
            context.Products.AddRange(
                new Product
                {
                    Id = 1,
                    Name = "Product 1",
                    Description = "Description 1",
                    Price = 10.99m,
                    CategoryId = 1,
                    StoreId = 1
                },
                new Product
                {
                    Id = 2,
                    Name = "Product 2",
                    Description = "Description 2",
                    Price = 20.99m,
                    CategoryId = 1,
                    StoreId = 1
                }
            );
            
            context.SaveChanges();
        }
        
        [Fact]
        public async Task GetAllAsync_ReturnsAllProducts()
        {
            // Arrange
            using var context = GetInMemoryDbContext();
            var repository = new ProductRepository(context);
            
            // Act
            var result = await repository.GetAllAsync();
            
            // Assert
            Assert.Equal(2, result.Count());
        }
        
        [Fact]
        public async Task GetByIdAsync_ReturnsCorrectProduct()
        {
            // Arrange
            using var context = GetInMemoryDbContext();
            var repository = new ProductRepository(context);
            
            // Act
            var result = await repository.GetByIdAsync(1);
            
            // Assert
            Assert.NotNull(result);
            Assert.Equal("Product 1", result.Name);
        }
        
        [Fact]
        public async Task CreateAsync_AddsNewProduct()
        {
            // Arrange
            using var context = GetInMemoryDbContext();
            var repository = new ProductRepository(context);
            var newProduct = new Product
            {
                Name = "New Product",
                Description = "New Description",
                Price = 30.99m,
                CategoryId = 1,
                StoreId = 1
            };
            
            // Act
            var result = await repository.CreateAsync(newProduct);
            
            // Assert
            Assert.NotNull(result);
            Assert.Equal("New Product", result.Name);
            Assert.Equal(3, await context.Products.CountAsync());
        }
        
        [Fact]
        public async Task UpdateAsync_UpdatesExistingProduct()
        {
            // Arrange
            using var context = GetInMemoryDbContext();
            var repository = new ProductRepository(context);
            var product = await context.Products.FindAsync(1);
            product.Name = "Updated Product";
            
            // Act
            var result = await repository.UpdateAsync(product);
            
            // Assert
            Assert.NotNull(result);
            Assert.Equal("Updated Product", result.Name);
            
            var updatedProduct = await context.Products.FindAsync(1);
            Assert.Equal("Updated Product", updatedProduct.Name);
        }
        
        [Fact]
        public async Task DeleteAsync_RemovesProduct()
        {
            // Arrange
            using var context = GetInMemoryDbContext();
            var repository = new ProductRepository(context);
            
            // Act
            var result = await repository.DeleteAsync(1);
            
            // Assert
            Assert.True(result);
            Assert.Equal(1, await context.Products.CountAsync());
            Assert.Null(await context.Products.FindAsync(1));
        }
    }
}
```

### Controller Tests
```csharp
using Microsoft.AspNetCore.Mvc;
using Moq;
using OmniStore.Controllers;
using OmniStore.DTOs;
using OmniStore.Services;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;

namespace OmniStore.Tests.Controllers
{
    public class ProductsControllerTests
    {
        private readonly Mock<IProductService> _mockProductService;
        private readonly ProductsController _controller;
        
        public ProductsControllerTests()
        {
            _mockProductService = new Mock<IProductService>();
            _controller = new ProductsController(_mockProductService.Object);
        }
        
        [Fact]
        public async Task GetProducts_ReturnsOkWithProducts()
        {
            // Arrange
            var products = new List<ProductDto>
            {
                new ProductDto { Id = 1, Name = "Product 1" },
                new ProductDto { Id = 2, Name = "Product 2" }
            };
            
            _mockProductService.Setup(x => x.GetAllProductsAsync(null, null))
                .ReturnsAsync(products);
                
            // Act
            var result = await _controller.GetProducts();
            
            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var returnValue = Assert.IsAssignableFrom<IEnumerable<ProductDto>>(okResult.Value);
            Assert.Equal(2, ((List<ProductDto>)returnValue).Count);
        }
        
        [Fact]
        public async Task GetProduct_WithValidId_ReturnsOkWithProduct()
        {
            // Arrange
            var product = new ProductDto { Id = 1, Name = "Product 1" };
            
            _mockProductService.Setup(x => x.GetProductByIdAsync(1))
                .ReturnsAsync(product);
                
            // Act
            var result = await _controller.GetProduct(1);
            
            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var returnValue = Assert.IsType<ProductDto>(okResult.Value);
            Assert.Equal(1, returnValue.Id);
        }
        
        [Fact]
        public async Task GetProduct_WithInvalidId_ReturnsNotFound()
        {
            // Arrange
            _mockProductService.Setup(x => x.GetProductByIdAsync(999))
                .ReturnsAsync((ProductDto)null);
                
            // Act
            var result = await _controller.GetProduct(999);
            
            // Assert
            Assert.IsType<NotFoundResult>(result.Result);
        }
        
        [Fact]
        public async Task CreateProduct_WithValidData_ReturnsCreatedAtAction()
        {
            // Arrange
            var createDto = new CreateProductDto
            {
                Name = "New Product",
                Price = 29.99m,
                CategoryId = 1
            };
            
            var createdProduct = new ProductDto
            {
                Id = 3,
                Name = "New Product",
                Price = 29.99m,
                CategoryId = 1
            };
            
            _mockProductService.Setup(x => x.CreateProductAsync(It.IsAny<CreateProductDto>()))
                .ReturnsAsync(createdProduct);
                
            // Act
            var result = await _controller.CreateProduct(createDto);
            
            // Assert
            var createdAtActionResult = Assert.IsType<CreatedAtActionResult>(result.Result);
            Assert.Equal(nameof(_controller.GetProduct), createdAtActionResult.ActionName);
            Assert.Equal(3, createdAtActionResult.RouteValues["id"]);
            var returnValue = Assert.IsType<ProductDto>(createdAtActionResult.Value);
            Assert.Equal("New Product", returnValue.Name);
        }
    }
}
```

## Common Issues and Solutions

### CORS Configuration
The most common issue when connecting the frontend to the backend is CORS (Cross-Origin Resource Sharing) policy. Ensure the backend allows requests from the frontend origin.

**Solution**: Configure CORS in `Program.cs`:

```csharp
// CORS Configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000")  // React development server
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Don't forget to use the CORS policy in the request pipeline
app.UseCors("AllowFrontend");
```

### Authentication Issues
If the frontend can't authenticate with the backend, it could be due to token validation issues.

**Solution**: Check JWT configuration in both frontend and backend:

1. Ensure the JWT token is properly generated with valid claims
2. Verify the token is included in the Authorization header as "Bearer [token]"
3. Check that token validation parameters are correctly configured

### Database Connection
Issues connecting to the database are common during development.

**Solution**: Verify connection string and ensure SQL Server is running:

```json
// appsettings.Development.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=OmniStore;Trusted_Connection=True;MultipleActiveResultSets=true"
  }
}
```

## Performance Optimization

### Entity Framework Optimization
1. **Use Async Methods**: All repository methods use async/await for better scalability
2. **Eager Loading**: Include related entities when needed using `.Include()`
3. **Projection**: Use DTOs to select only the fields you need
4. **No Tracking Queries**: Use `.AsNoTracking()` for read-only operations

### API Response Optimization
1. **Pagination**: Implement pagination for endpoints that return large collections
2. **Filtering**: Allow filtering on API endpoints to reduce response size
3. **Compression**: Enable response compression for larger payloads

## Security Considerations

### API Security
1. **JWT Authentication**: Secure endpoints with JWT tokens
2. **HTTPS**: Force HTTPS in production
3. **Input Validation**: Validate all input data using model validation
4. **Authorization**: Implement role-based access control

### Data Protection
1. **Password Hashing**: ASP.NET Identity handles password hashing
2. **Sensitive Data**: Never expose sensitive data in responses
3. **Entity Validation**: Validate entities before saving to database

## Deployment Considerations

### Production Configuration
Update `appsettings.Production.json` with production values:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Your-Production-Connection-String"
  },
  "Jwt": {
    "Key": "Your-Production-Secret-Key",
    "Issuer": "https://api.omnistore.com",
    "Audience": "https://omnistore.com"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Warning",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}
```

### Deployment Options
1. **Azure App Service**: Easy deployment with CI/CD pipelines
2. **Docker Containers**: Containerize the application for portability
3. **IIS on Windows Server**: Traditional hosting option

### Production Checklist
1. Set up proper logging and monitoring
2. Configure error handling middleware
3. Set up database backups
4. Implement health checks
5. Use HTTPS with valid SSL certificate
6. Update CORS policy for production domains

## Future Enhancements

### Payment Gateway Integration
Implement integration with payment processors like Stripe or PayPal:

```csharp
public class PaymentService : IPaymentService
{
    private readonly IConfiguration _configuration;
    
    public PaymentService(IConfiguration configuration)
    {
        _configuration = configuration;
    }
    
    public async Task<PaymentResult> ProcessPaymentAsync(PaymentRequest request)
    {
        // Integration with payment gateway like Stripe
        StripeConfiguration.ApiKey = _configuration["Stripe:SecretKey"];
        
        var options = new PaymentIntentCreateOptions
        {
            Amount = (long)(request.Amount * 100), // Convert to cents
            Currency = "usd",
            PaymentMethodTypes = new List<string> { "card" },
            ReceiptEmail = request.Email,
            Description = $"Order #{request.OrderId}"
        };
        
        var service = new PaymentIntentService();
        var intent = await service.CreateAsync(options);
        
        return new PaymentResult
        {
            Success = true,
            TransactionId = intent.Id,
            ClientSecret = intent.ClientSecret
        };
    }
}
```

### Advanced Search and Filtering
Implement Elasticsearch for advanced product search:

```csharp
public class ElasticsearchProductRepository : IProductSearchRepository
{
    private readonly ElasticClient _client;
    
    public ElasticsearchProductRepository(ElasticClient client)
    {
        _client = client;
    }
    
    public async Task<IEnumerable<Product>> SearchAsync(ProductSearchParams searchParams)
    {
        var searchResponse = await _client.SearchAsync<Product>(s => s
            .Query(q => q
                .Bool(b => b
                    .Should(
                        sh => sh.Match(m => m.Field(f => f.Name).Query(searchParams.Query).Boost(2)),
                        sh => sh.Match(m => m.Field(f => f.Description).Query(searchParams.Query))
                    )
                    .Filter(
                        f => f.Term(t => t.Field(p => p.CategoryId).Value(searchParams.CategoryId)),
                        f => f.Range(r => r.Field(p => p.Price).LessThanOrEquals(searchParams.MaxPrice))
                    )
                )
            )
            .Sort(so => so.Descending(p => p.CreatedAt))
            .From(searchParams.Skip)
            .Size(searchParams.Take)
        );
        
        return searchResponse.Documents;
    }
}
```

### Real-time Notifications
Implement SignalR for real-time order updates:

```csharp
public class NotificationHub : Hub
{
    public async Task SendOrderStatusUpdate(string userId, string orderId, string status)
    {
        await Clients.User(userId).SendAsync("ReceiveOrderUpdate", orderId, status);
    }
}
```

Configure SignalR in `Program.cs`:

```csharp
builder.Services.AddSignalR();

// In app configuration
app.MapHub<NotificationHub>("/hubs/notifications");
```

### Analytics and Reporting
Implement a reporting service for store owners:

```csharp
public class ReportingService : IReportingService
{
    private readonly IOrderRepository _orderRepository;
    
    public ReportingService(IOrderRepository orderRepository)
    {
        _orderRepository = orderRepository;
    }
    
    public async Task<SalesReportDto> GenerateSalesReportAsync(int storeId, DateTime startDate, DateTime endDate)
    {
        var orders = await _orderRepository.GetOrdersByStoreAndDateRangeAsync(storeId, startDate, endDate);
        
        var report = new SalesReportDto
        {
            StartDate = startDate,
            EndDate = endDate,
            TotalSales = orders.Sum(o => o.Total),
            OrderCount = orders.Count(),
            AverageOrderValue = orders.Count() > 0 ? orders.Average(o => o.Total) : 0,
            TopSellingProducts = await GetTopSellingProductsAsync(storeId, startDate, endDate, 5),
            DailySales = GetDailySales(orders)
        };
        
        return report;
    }
    
    // Additional reporting methods
}
```