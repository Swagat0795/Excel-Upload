using System.ComponentModel.DataAnnotations;

namespace ExcelManipulation.Models
{
    public class CustomerTaxCreateRequest
    {
        [Required]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        public string LastName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Range(0, double.MaxValue)]
        public decimal AnnualCtc { get; set; }
    }
}
