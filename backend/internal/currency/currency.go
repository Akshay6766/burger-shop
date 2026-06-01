package currency

import "fmt"

func FormatINR(amount float64) string {
	return fmt.Sprintf("₹%.2f", amount)
}
