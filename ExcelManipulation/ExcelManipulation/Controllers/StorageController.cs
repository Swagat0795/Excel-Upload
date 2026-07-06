
using ExcelManipulation.Services.Interface;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
public class StorageController : ControllerBase
{
    private readonly IBlobStorageService _blobStorageService;

    public StorageController(IBlobStorageService blobStorageService)
    {
        _blobStorageService = blobStorageService;
    }

    [HttpPost("upload")]
    public async Task<IActionResult> UploadFile(IFormFile file)
    {
        var result = await _blobStorageService.UploadFileAsync(file);
        return Ok(result);
    }



}
