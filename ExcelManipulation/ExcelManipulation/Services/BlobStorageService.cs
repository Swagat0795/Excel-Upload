using Azure.Storage.Blobs;
using ExcelManipulation.Services.Interface;


namespace ExcelManipulation.Services
{
    public class BlobStorageService : IBlobStorageService
    {
        private readonly IConfiguration _config;
        private readonly BlobServiceClient _blobServiceClient;

        public BlobStorageService(IConfiguration config, BlobServiceClient blobServiceClient)
        {
            _config = config;
            _blobServiceClient = blobServiceClient;
        }

        public async Task<bool> UploadFileAsync(IFormFile file)
        {
           var connectionString = _config.GetConnectionString("AzureBlobStorage");

            BlobContainerClient containerClient = new BlobContainerClient(connectionString, "test");
            await containerClient.CreateIfNotExistsAsync();

              string uniqueFileName =
            $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            //string uniqueFileName = DateTime.UtcNow.ToString("yyyyMMddHHmmssfff");
            BlobClient blobClient = containerClient.GetBlobClient(uniqueFileName);

            var stream = file.OpenReadStream();
            await blobClient.UploadAsync(stream, overwrite: true);
            return true;
        }
    }
}
