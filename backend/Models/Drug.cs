namespace backend.Models
{
    public class Drug
    {
        public int Id { get; set; }
        public required string DrugName { get; set; }
        public required string GenericName { get; set; }
        public required string Category { get; set; } // e.g., Antibiotic, Analgesic
        public required string RouteOfAdministration { get; set; } // e.g., Oral, IV, Topical
        public bool IsActive { get; set; } = true;

        // Audit properties
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public string? CreatedBy { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public string? UpdatedBy { get; set; }
    }
}
