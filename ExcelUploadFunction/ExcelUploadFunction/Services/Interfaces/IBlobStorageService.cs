
namespace ExcelUploadFunction.Services.Interfaces
{
    public interface IBlobStorageService
    {
        Task<Stream> DownloadBlobAsync(string containerName, string blobName);
    }
}
