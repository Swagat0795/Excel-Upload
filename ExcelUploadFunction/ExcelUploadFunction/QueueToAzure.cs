using System.IO;
using System.Text.Json;
using ClosedXML.Excel;
using ExcelUploadFunction.Data;
using ExcelUploadFunction.Models;
using ExcelUploadFunction.Services.Interfaces;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.Logging;

namespace ExcelUploadFunction;

public class QueueToAzure
{
    private readonly ILogger<QueueToAzure> _logger;
    private readonly IBlobStorageService _blobStorageService;
    private readonly ApplicationDbContext _context;

    public QueueToAzure(ILogger<QueueToAzure> logger, IBlobStorageService blobStorageService, ApplicationDbContext context)
    {
        _logger = logger;
        _context = context;
        _blobStorageService = blobStorageService;

    }

    [Function(nameof(QueueToAzure))]
    public async Task<Task> Run(
        [ServiceBusTrigger("test", Connection = "AzureServiceBus")]
        string message)
    {

        var uploadMessage = JsonSerializer.Deserialize<BlobUploadMessage>(
    message,
    new JsonSerializerOptions
    {
        PropertyNameCaseInsensitive = true
    });

        var stream = await _blobStorageService.DownloadBlobAsync(
     uploadMessage.ContainerName,
     uploadMessage.BlobName);


        using var workbook = new XLWorkbook(stream);
        var worksheet = workbook.Worksheet(1);

        var headerRow = worksheet.FirstRowUsed();

        var headers = headerRow.Cells()
            .Select((cell, index) => new
            {
                Name = cell.GetString(),
                Index = index + 1
            })
            .ToDictionary(x => x.Name, x => x.Index);

        var customers = new List<Customer>();

        foreach (var row in worksheet.RowsUsed().Skip(1))
        {
            var customer = new Customer
            {
                FirstName = row.Cell(headers["FirstName"]).GetString(),
                LastName = row.Cell(headers["LastName"]).GetString(),
                Email = row.Cell(headers["Email"]).GetString(),
                AnnualCtc = row.Cell(headers["AnnualCtc"]).GetValue<decimal>(),
                Tds = row.Cell(headers["Tds"]).GetValue<decimal>(),
                AnnualIncome = row.Cell(headers["AnnualIncome"]).GetValue<decimal>(),
                MonthlyIncome = row.Cell(headers["MonthlyIncome"]).GetValue<decimal>()
            };

            customers.Add(customer);
        }

        await _context.Customers.AddRangeAsync(customers);
        await _context.SaveChangesAsync();

        return Task.CompletedTask;
    }
}
