namespace ExcelManipulation.Models
{
    public class Customer
    {
        public int Id { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string Email { get; set; }
        public decimal AnnualCtc { get; set; }
        public decimal Tds { get; set; }
        public decimal AnnualIncome { get; set; }
        public decimal MonthlyIncome { get; set;}
        public string? Notes { get; set; }
    }
}
