
using ExcelManipulation.Models;
using ExcelManipulation.Services.Interface;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
public class StorageController : ControllerBase
{
    private readonly IBlobStorageService _blobStorageService;
    private readonly IPublishMessage _publishMessage;
    private readonly ILogger<StorageController> _logger;

    public StorageController(IBlobStorageService blobStorageService, IPublishMessage publishMessage, ILogger<StorageController> logger)
    {
        _blobStorageService = blobStorageService;
        _publishMessage = publishMessage;
        _logger = logger;
    }

    [HttpPost("upload")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UploadFile([FromForm] UploadFileRequest request)
    {
        var file = request.File;

        if (file == null || file.Length == 0)
        {
            return BadRequest("Please select an Excel file to upload.");
        }

        _logger.LogInformation("Starting blob upload...");

        var result = await _blobStorageService.UploadFileAsync(file);

        _logger.LogInformation("Blob upload completed.");

        _logger.LogInformation("Publishing Service Bus message...");

        await _publishMessage.PublishMessageAsync(result);

        _logger.LogInformation("Service Bus message published.");
        return Ok();
    }



}
