
using ExcelUploadFunction.Models;
using Microsoft.EntityFrameworkCore;

namespace ExcelUploadFunction.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }
        public DbSet<Patient> Patients { get; set; }
        public DbSet<Customer> Customers { get; set; }

    }
}
