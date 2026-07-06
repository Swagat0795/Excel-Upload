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

        //[HttpPost]
        //public async Task<IActionResult> AddPatient([FromBody] Patient patient)
        //{
        //    await _publishMessage.PublishMessageAsync(patient);
        //    return Ok();
        //}
    }
}
