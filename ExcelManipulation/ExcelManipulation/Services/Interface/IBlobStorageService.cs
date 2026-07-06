namespace ExcelManipulation.Services.Interface
{
    public interface IBlobStorageService
    {
        Task<bool> UploadFileAsync(IFormFile file);
    }
}
