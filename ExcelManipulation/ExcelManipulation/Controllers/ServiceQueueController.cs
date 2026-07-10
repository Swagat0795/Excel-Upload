using ExcelManipulation.Models;
using ExcelManipulation.Services.Interface;
using Microsoft.AspNetCore.Mvc;

namespace ExcelManipulation.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ServiceQueueController : ControllerBase
    {
        private readonly IPublishMessage _publishMessage;

        public ServiceQueueController(IPublishMessage publishMessage)
        {
            _publishMessage = publishMessage;
        }

        [HttpPost]
        public async Task<IActionResult> AddExcel([FromBody] BlobUploadMessage message)
        {
            await _publishMessage.PublishMessageAsync(message);
            return Ok(message);
        }
    }
}
