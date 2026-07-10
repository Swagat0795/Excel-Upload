using ExcelManipulation.Data;
using ExcelManipulation.Models;
using ExcelManipulation.Utilities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ExcelManipulation.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CustomerTaxController : ControllerBase
    {
        private readonly ApplicationDbContext _dbContext;

        public CustomerTaxController(ApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        [HttpGet("GetAll")]
        public async Task<ActionResult<List<Customer>>> GetAllCustomers()
        {
            var result = await _dbContext.Customers.ToListAsync();
            return Ok(result);
        }

        [HttpPost]
        public async Task<ActionResult<TaxCalculationResponse>> CalculateTaxFromCustomer([FromBody] CustomerTaxCreateRequest request)
        {
            var result = CalculateNewTaxRegime.Calculate(request.AnnualCtc);

            var customer = new Customer
            {
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email,
                AnnualCtc = request.AnnualCtc,
                Tds = result.TDS,
                AnnualIncome = result.InHand,
                MonthlyIncome = result.InHand / 12m
            };

            _dbContext.Customers.Add(customer);
            await _dbContext.SaveChangesAsync();

            return Ok(result);
        }

        [HttpGet("{id:int}/notes")]
        public async Task<ActionResult<string>> GetCustomerNotes(int id)
        {
            var customer = await _dbContext.Customers.FindAsync(id);

            if (customer is null)
            {
                return NotFound();
            }

            return Ok(customer.Notes ?? string.Empty);
        }

        [HttpPost("{id:int}/notes")]
        public async Task<IActionResult> UpdateCustomerNotes(int id, [FromBody] CustomerNoteUpdateRequest request)
        {
            var customer = await _dbContext.Customers.FindAsync(id);

            if (customer is null)
            {
                return NotFound();
            }

            customer.Notes = request.Notes;
            await _dbContext.SaveChangesAsync();

            return Ok();
        }
    }
}
