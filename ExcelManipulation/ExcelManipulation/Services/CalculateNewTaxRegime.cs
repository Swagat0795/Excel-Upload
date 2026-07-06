using ExcelManipulation.Models;

namespace ExcelManipulation.Services
{
    public static class CalculateNewTaxRegime
    {
        public static TaxCalculationResponse Calculate(decimal salary)
        {
            decimal tax = CalculateTax(salary);
            return new TaxCalculationResponse
            {
                TDS = tax,
                InHand = salary - tax
            };
        }

        private static decimal CalculateTax(decimal salary)
        {
            decimal tax = 0;
            if (salary <= 400000m)
            {
                return 0m;
            }

            if (salary > 400000m)
            {
                tax += (Math.Min(salary - 400000m, 400000m)) * 0.05m;
            }
            if (salary > 800000m)
            {
                tax += (Math.Min(salary - 800000m, 400000m)) * 0.1m;
            }
            if (salary > 1200000m)
            {
                tax += (Math.Min(salary - 1200000m, 400000m)) * 0.15m;
            }
            if (salary > 1600000m)
            {
                tax += (Math.Min(salary - 1600000m, 400000m)) * 0.2m;
            }
            if (salary > 2000000m)
            {
                tax += (Math.Min(salary - 2000000m, 400000m)) * 0.25m;
            }
            if (salary > 2400000m)
            {
                tax += (salary - 2400000m) * 0.3m;
            }

            return tax + (tax * 0.04m);
        }
    }
}
