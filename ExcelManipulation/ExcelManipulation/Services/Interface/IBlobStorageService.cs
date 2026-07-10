using ExcelManipulation.Models;

namespace ExcelManipulation.Services.Interface
{
    public interface IBlobStorageService
    {
        Task<BlobUploadMessage> UploadFileAsync(IFormFile file);
    }
}
