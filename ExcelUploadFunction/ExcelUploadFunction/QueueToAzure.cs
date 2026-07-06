
using System.Text.Json;
using Azure.Messaging.ServiceBus;
using ExcelUploadFunction.Data;
using ExcelUploadFunction.Models;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.Logging;

namespace ExcelUploadFunction;

public class QueueToAzure
{
    private readonly ILogger<QueueToAzure> _logger;
    private readonly ApplicationDbContext _context;

    public QueueToAzure(ILogger<QueueToAzure> logger, ApplicationDbContext context)
    {
        _logger = logger;
        _context = context;
    }

    [Function(nameof(QueueToAzure))]
    public async Task Run(
        [ServiceBusTrigger("test", Connection = "AzureServiceBus")]
        ServiceBusReceivedMessage message,
        ServiceBusMessageActions messageActions)
    {

        string body = message.Body.ToString();
        //Console.WriteLine(body);

        // var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
        var patientData = JsonSerializer.Deserialize<Patient>(body);

        // Console.WriteLine(patientData);
        //if (patientData != null)
        //{
        //    var entity = new Patient
        //    {
        //        PatientName = patientData.PatientName,
        //        PatientNumber = patientData.PatientNumber,
        //        Email = patientData.Email,
        //    };

        // Console.WriteLine(entity);
        if (patientData != null)
        {

            _context.Patients.Add(patientData);
        }
        else
        {

            throw new Exception("Failed to add patient data to the context.");
        }

        await _context.SaveChangesAsync();
    }
}
