namespace ExcelUploadFunction.Models
{
    public class BlobUploadMessage
    {
        public string BlobName { get; set; } = string.Empty;

        public string OriginalFileName { get; set; } = string.Empty;

        public string ContainerName { get; set; } = string.Empty;

        public string ContentType { get; set; } = string.Empty;

        public string BlobUri { get; set; } = string.Empty;

        public DateTime UploadedAtUtc { get; set; }
    }
}
