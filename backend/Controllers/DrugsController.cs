using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;
using System.Security.Claims;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DrugsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DrugsController(AppDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// GET /api/drugs?search=&page=1&pageSize=10
        /// Returns a paginated, filtered list of drugs.
        /// </summary>
        [HttpGet]
        public async Task<ActionResult> GetDrugs(
            [FromQuery] string? search = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            var query = _context.Drugs.AsQueryable();

            // Filter by search term (drug name or category)
            if (!string.IsNullOrWhiteSpace(search))
            {
                var searchLower = search.ToLower();
                query = query.Where(d =>
                    d.DrugName.ToLower().Contains(searchLower) ||
                    d.GenericName.ToLower().Contains(searchLower) ||
                    d.Category.ToLower().Contains(searchLower));
            }

            var totalCount = await query.CountAsync();

            var drugs = await query
                .OrderBy(d => d.DrugName)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return Ok(new
            {
                data = drugs,
                totalCount,
                page,
                pageSize,
                totalPages = (int)Math.Ceiling((double)totalCount / pageSize)
            });
        }

        /// <summary>
        /// GET /api/drugs/{id}
        /// Returns a single drug detail.
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<Drug>> GetDrug(int id)
        {
            var drug = await _context.Drugs.FindAsync(id);

            if (drug == null)
            {
                return NotFound(new { message = "Drug not found." });
            }

            return drug;
        }

        /// <summary>
        /// POST /api/drugs
        /// Creates a new drug. Administrator only.
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<Drug>> CreateDrug([FromBody] CreateDrugRequest request)
        {
            var userName = User.FindFirst("preferred_username")?.Value ?? User.FindFirst("name")?.Value ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "unknown";

            var drug = new Drug
            {
                DrugName = request.DrugName,
                GenericName = request.GenericName,
                Category = request.Category,
                RouteOfAdministration = request.RouteOfAdministration,
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                CreatedBy = userName
            };

            _context.Drugs.Add(drug);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetDrug), new { id = drug.Id }, drug);
        }

        /// <summary>
        /// PUT /api/drugs/{id}
        /// Updates drug details. Administrator only.
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Administrator")]
        public async Task<IActionResult> UpdateDrug(int id, [FromBody] UpdateDrugRequest request)
        {
            var drug = await _context.Drugs.FindAsync(id);
            if (drug == null)
            {
                return NotFound(new { message = "Drug not found." });
            }

            var userName = User.FindFirst("preferred_username")?.Value ?? User.FindFirst("name")?.Value ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "unknown";

            drug.DrugName = request.DrugName;
            drug.GenericName = request.GenericName;
            drug.Category = request.Category;
            drug.RouteOfAdministration = request.RouteOfAdministration;
            drug.UpdatedAt = DateTime.UtcNow;
            drug.UpdatedBy = userName;

            await _context.SaveChangesAsync();

            return Ok(drug);
        }

        /// <summary>
        /// PATCH /api/drugs/{id}/status
        /// Toggles Active/Inactive status. Administrator only.
        /// </summary>
        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Administrator")]
        public async Task<IActionResult> ToggleDrugStatus(int id)
        {
            var drug = await _context.Drugs.FindAsync(id);
            if (drug == null)
            {
                return NotFound(new { message = "Drug not found." });
            }

            var userName = User.FindFirst("preferred_username")?.Value ?? User.FindFirst("name")?.Value ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "unknown";

            drug.IsActive = !drug.IsActive;
            drug.UpdatedAt = DateTime.UtcNow;
            drug.UpdatedBy = userName;

            await _context.SaveChangesAsync();

            return Ok(new { id = drug.Id, isActive = drug.IsActive });
        }

        // --- Request DTOs ---

        public class CreateDrugRequest
        {
            public required string DrugName { get; set; }
            public required string GenericName { get; set; }
            public required string Category { get; set; }
            public required string RouteOfAdministration { get; set; }
        }

        public class UpdateDrugRequest
        {
            public required string DrugName { get; set; }
            public required string GenericName { get; set; }
            public required string Category { get; set; }
            public required string RouteOfAdministration { get; set; }
        }
    }
}
