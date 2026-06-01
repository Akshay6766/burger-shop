package db

import (
	"time"
)

type CategorySales struct {
	Category   string  `json:"category"`
	Revenue    float64 `json:"revenue"`
	Quantity   int     `json:"quantity"`
	OrderCount int     `json:"orderCount"`
}

type SalesReport struct {
	Period       string          `json:"period"`
	From         string          `json:"from"`
	To           string          `json:"to"`
	TotalRevenue float64         `json:"totalRevenue"`
	TotalOrders  int             `json:"totalOrders"`
	TotalItems   int             `json:"totalItems"`
	Categories   []CategorySales `json:"categories"`
}

func (s *Store) SalesByCategory(from, to *time.Time) (*SalesReport, error) {
	report := &SalesReport{
		Categories: []CategorySales{},
	}

	var where string
	var args []any
	if from != nil && to != nil {
		where = `WHERE datetime(o.created_at) >= datetime(?) AND datetime(o.created_at) < datetime(?)`
		args = append(args, from.UTC().Format(time.RFC3339), to.UTC().Format(time.RFC3339))
		report.From = from.Format(time.RFC3339)
		report.To = to.Format(time.RFC3339)
	}

	catQuery := `
SELECT
  COALESCE(NULLIF(TRIM(oi.category), ''), NULLIF(TRIM(m.category), ''), 'Other') AS cat_name,
  COALESCE(SUM(oi.line_total), 0) AS revenue,
  COALESCE(SUM(oi.quantity), 0) AS qty,
  COUNT(DISTINCT oi.order_id) AS order_count
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
LEFT JOIN menu_items m ON m.name = oi.item_name
` + where + `
GROUP BY cat_name
ORDER BY revenue DESC`

	rows, err := s.DB.Query(catQuery, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var c CategorySales
		if err := rows.Scan(&c.Category, &c.Revenue, &c.Quantity, &c.OrderCount); err != nil {
			return nil, err
		}
		c.Revenue = Round2(c.Revenue)
		report.Categories = append(report.Categories, c)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	orderQuery := `SELECT COUNT(*), COALESCE(SUM(grand_total), 0) FROM orders o ` + where
	var orderArgs []any
	if from != nil && to != nil {
		orderArgs = args
	}
	if err := s.DB.QueryRow(orderQuery, orderArgs...).Scan(&report.TotalOrders, &report.TotalRevenue); err != nil {
		return nil, err
	}
	report.TotalRevenue = Round2(report.TotalRevenue)

	itemQuery := `
SELECT COALESCE(SUM(oi.quantity), 0)
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
` + where
	if err := s.DB.QueryRow(itemQuery, orderArgs...).Scan(&report.TotalItems); err != nil {
		return nil, err
	}

	return report, nil
}

func (s *Store) CategoryForItem(name string) string {
	var cat string
	err := s.DB.QueryRow(`SELECT category FROM menu_items WHERE name = ?`, name).Scan(&cat)
	if err != nil || cat == "" {
		return "Other"
	}
	return cat
}
