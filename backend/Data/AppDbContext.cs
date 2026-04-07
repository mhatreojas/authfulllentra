using Microsoft.EntityFrameworkCore;
using backend.Models;

namespace backend.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Drug> Drugs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Seed users — password: "password123" BCrypt hash
            var passwordHash = "$2a$11$SJcEJsLbHIqNHfNRsSzp9uvxJksExjbn5/9mFQUJzBMfOrdpjg1HW";

            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = 1,
                    UserName = "admin",
                    Password = passwordHash,
                    Role = "Administrator",
                    IsActive = true
                },
                new User
                {
                    Id = 2,
                    UserName = "staff",
                    Password = passwordHash,
                    Role = "ClinicalStaff",
                    IsActive = true
                }
            );

            // Seed sample drugs
            modelBuilder.Entity<Drug>().HasData(
                new Drug
                {
                    Id = 1,
                    DrugName = "Paracetamol",
                    GenericName = "Acetaminophen",
                    Category = "Analgesic",
                    RouteOfAdministration = "Oral",
                    IsActive = true,
                    CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    CreatedBy = "system"
                },
                new Drug
                {
                    Id = 2,
                    DrugName = "Amoxicillin",
                    GenericName = "Amoxicillin Trihydrate",
                    Category = "Antibiotic",
                    RouteOfAdministration = "Oral",
                    IsActive = true,
                    CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    CreatedBy = "system"
                },
                new Drug
                {
                    Id = 3,
                    DrugName = "Morphine Sulfate",
                    GenericName = "Morphine",
                    Category = "Analgesic",
                    RouteOfAdministration = "IV",
                    IsActive = true,
                    CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    CreatedBy = "system"
                },
                new Drug
                {
                    Id = 4,
                    DrugName = "Betamethasone Cream",
                    GenericName = "Betamethasone",
                    Category = "Corticosteroid",
                    RouteOfAdministration = "Topical",
                    IsActive = true,
                    CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    CreatedBy = "system"
                },
                new Drug
                {
                    Id = 5,
                    DrugName = "Ciprofloxacin",
                    GenericName = "Ciprofloxacin Hydrochloride",
                    Category = "Antibiotic",
                    RouteOfAdministration = "Oral",
                    IsActive = false,
                    CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    CreatedBy = "system"
                }
            );
        }
    }
}
