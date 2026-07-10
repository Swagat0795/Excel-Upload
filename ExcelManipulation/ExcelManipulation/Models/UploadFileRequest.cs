using Microsoft.AspNetCore.Mvc;

namespace ExcelManipulation.Models
{
    public class UploadFileRequest
    {
        [FromForm(Name = "file")]
        public IFormFile File { get; set; } = default!;
    }
}
