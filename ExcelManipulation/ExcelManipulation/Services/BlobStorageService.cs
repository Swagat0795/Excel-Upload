using Azure.Storage.Blobs;
using ExcelManipulation.Models;
using ExcelManipulation.Services.Interface;

namespace ExcelManipulation.Services
{
    public class BlobStorageService : IBlobStorageService
    {
        private readonly BlobServiceClient _blobServiceClient;

        public BlobStorageService(BlobServiceClient blobServiceClient, IPublishMessage publishMessage)
        {
            _blobServiceClient = blobServiceClient;
        }

        public async Task<BlobUploadMessage> UploadFileAsync(IFormFile file)
        {
            const string containerName = "test";

            var containerClient = _blobServiceClient.GetBlobContainerClient(containerName);
            await containerClient.CreateIfNotExistsAsync();

            var uniqueFileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            var blobClient = containerClient.GetBlobClient(uniqueFileName);

            await using var stream = file.OpenReadStream();
            await blobClient.UploadAsync(stream, overwrite: true);

            var message = new BlobUploadMessage
            {
                BlobName = uniqueFileName,
                OriginalFileName = file.FileName,
                ContainerName = containerName,
                ContentType = file.ContentType ?? string.Empty,
                BlobUri = blobClient.Uri.ToString(),
                UploadedAtUtc = DateTime.UtcNow
            };

           // await _publishMessage.PublishMessageAsync(message);

            return message;
        }
    }
}
