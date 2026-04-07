namespace backend.Models
{
    public class User
    {
        public int Id { get; set; }
        public required string UserName { get; set; }
        public required string Password { get; set; }
        public required string Role { get; set; } // "Administrator" or "ClinicalStaff"
        public bool IsActive { get; set; } = true;
    }
}
