package models

type MenuItem struct {
	ID       int64   `json:"id"`
	Name     string  `json:"name"`
	Category string  `json:"category"`
	Price    float64 `json:"price"`
}

type CartLine struct {
	ID       int64   `json:"id"`
	Name     string  `json:"name"`
	Price    float64 `json:"price"`
	Quantity int     `json:"quantity"`
}

type OrderRequest struct {
	Items []CartLine `json:"items"`
}

type OrderResponse struct {
	Token     int     `json:"token"`
	GrandTotal float64 `json:"grandTotal"`
	Receipt   string  `json:"receipt"`
	CreatedAt string  `json:"createdAt"`
}

type TokenResponse struct {
	NextToken int `json:"nextToken"`
}

type MenuResponse struct {
	Categories []string   `json:"categories"`
	Items      []MenuItem `json:"items"`
}
