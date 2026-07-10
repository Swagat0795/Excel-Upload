
using ExcelDataReader;
using ExcelUploadFunction.Data;
using ExcelUploadFunction.Models;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.Logging;

namespace ExcelUploadFunction;

public class BlobToFunction
{
    private readonly ILogger<BlobToFunction> _logger;
    private readonly ApplicationDbContext _context;


    public BlobToFunction(ILogger<BlobToFunction> logger, ApplicationDbContext context)
    {
        _logger = logger;
        _context = context;
    }

    [Function(nameof(BlobToFunction))]
    public async Task Run([BlobTrigger("test/{name}", Connection = "AzureBlobStorage")] Stream stream, string name)
    {
        var connectionString = Environment.GetEnvironmentVariable("DefaultConnection");
        //using var blobStreamReader = new StreamReader(stream);
        //var content = await blobStreamReader.ReadToEndAsync();
        //_logger.LogInformation("C# Blob trigger function Processed blob\n Name: {name} \n Data: {content}", name, content);
        if (stream.CanSeek)
        {
            stream.Position = 0;
        }

        System.Text.Encoding.RegisterProvider(System.Text.CodePagesEncodingProvider.Instance);

        using (var reader = ExcelReaderFactory.CreateReader(stream))
        {
            // 2. CRITICAL: Use explicit DataSet configurations
            var result = reader.AsDataSet(new ExcelDataSetConfiguration()
            {
                ConfigureDataTable = (_) => new ExcelDataTableConfiguration()
                {
                    UseHeaderRow = true // Converts your first Excel row into column names
                }
            });

            // Verify sheets actually exist 
            if (result.Tables.Count > 0)
            {
                var table = result.Tables[0]; // Pull the very first sheet safely by index

                var patientList = new List<Patient>();

                foreach (System.Data.DataRow row in table.Rows)
                {

                    // Bind Excel row values directly to the Patient Model
                    var patient = new Patient
                    {
                        // Safely access by Column Name string (matching your Excel header exactly)
                        PatientName = row["Patient Name"]?.ToString(),
                        PatientNumber = row["Patient Number"]?.ToString(),
                        Email = row["Email"]?.ToString()
                    };

                    patientList.Add(patient);
                    await _context.Patients.AddAsync(patient);
                    await _context.SaveChangesAsync();


                }
            }
        }
    }


}