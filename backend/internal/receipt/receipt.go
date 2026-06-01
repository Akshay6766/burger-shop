package receipt

import (
	"fmt"
	"strings"
	"time"

	"burger-shop/backend/internal/currency"
	"burger-shop/backend/internal/db"
	"burger-shop/backend/internal/storeinfo"
)

const ClosingMsg = "Thank you! Enjoy your meal."

type Line struct {
	Name      string
	Quantity  int
	UnitPrice float64
	LineTotal float64
}

func Format(items []Line, token int, grandTotal float64, createdAt time.Time) string {
	var b strings.Builder
	lines := []string{
		strings.ToUpper(storeinfo.Name),
		storeinfo.Address,
		storeinfo.Phone,
		createdAt.Format("2006-01-02 15:04"),
		fmt.Sprintf("Token #%d", token),
		strings.Repeat("-", 32),
	}
	for _, it := range items {
		left := fmt.Sprintf("%dx %s", it.Quantity, it.Name)
		right := currency.FormatINR(it.LineTotal)
		lines = append(lines, joinColumns(left, right, 32))
		lines = append(lines, wrap(fmt.Sprintf("@ %s ea", currency.FormatINR(it.UnitPrice)), 32)...)
	}
	lines = append(lines, strings.Repeat("-", 32))
	lines = append(lines, joinColumns("TOTAL", currency.FormatINR(grandTotal), 32))
	lines = append(lines, wrap(ClosingMsg, 32)...)

	for _, l := range lines {
		for _, part := range wrap(l, 32) {
			if part == "" {
				continue
			}
			b.WriteString(part)
			b.WriteByte('\n')
		}
	}
	return b.String()
}

func joinColumns(left, right string, width int) string {
	if len(left)+len(right)+1 <= width {
		return left + strings.Repeat(" ", width-len(left)-len(right)) + right
	}
	return left
}

func wrap(text string, width int) []string {
	if width <= 0 {
		return []string{text}
	}
	words := strings.Fields(text)
	if len(words) == 0 {
		return []string{""}
	}
	var out []string
	var cur strings.Builder
	for _, w := range words {
		if cur.Len() == 0 {
			cur.WriteString(w)
			continue
		}
		if cur.Len()+1+len(w) <= width {
			cur.WriteByte(' ')
			cur.WriteString(w)
		} else {
			out = append(out, cur.String())
			cur.Reset()
			cur.WriteString(w)
		}
	}
	if cur.Len() > 0 {
		out = append(out, cur.String())
	}
	return out
}

func BuildLines(items []struct {
	Name      string
	Category  string
	Price     float64
	Quantity  int
	LineTotal float64
}) []Line {
	lines := make([]Line, len(items))
	for i, it := range items {
		lines[i] = Line{
			Name:      it.Name,
			Quantity:  it.Quantity,
			UnitPrice: it.Price,
			LineTotal: db.Round2(it.LineTotal),
		}
	}
	return lines
}
