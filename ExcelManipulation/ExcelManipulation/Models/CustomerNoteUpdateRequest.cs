using System.ComponentModel.DataAnnotations;

namespace ExcelManipulation.Models
{
    public class CustomerNoteUpdateRequest
    {
        [Required]
        public string Notes { get; set; } = string.Empty;
    }
}
