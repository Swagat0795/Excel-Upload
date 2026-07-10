
using Azure.Monitor.OpenTelemetry.Exporter;
using Azure.Storage.Blobs;
using ExcelUploadFunction.Data;
using ExcelUploadFunction.Services;
using ExcelUploadFunction.Services.Interfaces;
using Microsoft.Azure.Functions.Worker.Builder;
using Microsoft.Azure.Functions.Worker.OpenTelemetry;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

var builder = FunctionsApplication.CreateBuilder(args);

var connectionString = Environment.GetEnvironmentVariable("DefaultConnection");
var blobConnectionString = Environment.GetEnvironmentVariable("AzureBlobStorage");

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(connectionString));

builder.Services.AddSingleton(_ =>
    new BlobServiceClient(blobConnectionString));
builder.Services.AddScoped<IBlobStorageService, BlobStorageService>();

builder.ConfigureFunctionsWebApplication();

if (!string.IsNullOrEmpty(Environment.GetEnvironmentVariable("APPLICATIONINSIGHTS_CONNECTION_STRING")))
{
    builder.Services.AddOpenTelemetry()
        .UseFunctionsWorkerDefaults()
        .UseAzureMonitorExporter();
}

builder.Build().Run();
