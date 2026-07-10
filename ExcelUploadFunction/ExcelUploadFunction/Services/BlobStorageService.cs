

using Azure.Storage.Blobs;
using ExcelUploadFunction.Services.Interfaces;


namespace ExcelUploadFunction.Services
{
   
    public class BlobStorageService : IBlobStorageService
    {
        private readonly BlobServiceClient _blobServiceClient;

        public BlobStorageService(BlobServiceClient blobServiceClient)
        {
            _blobServiceClient = blobServiceClient;
        }

        public async Task<Stream> DownloadBlobAsync( string containerName,string blobName)
        {
        
        var containerClient = _blobServiceClient.GetBlobContainerClient(containerName);

            var blobClient = containerClient.GetBlobClient(blobName);

            if (!await blobClient.ExistsAsync())
            {
                throw new FileNotFoundException(
                    $"Blob '{blobName}' was not found in container '{containerName}'.");
            }

            var memoryStream = new MemoryStream();

            await blobClient.DownloadToAsync(memoryStream);

            memoryStream.Position = 0;

            return memoryStream;
        }
    }
}

