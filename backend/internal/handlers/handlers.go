package handlers

import (
	"encoding/json"
	"net/http"
	"time"

	"burger-shop/backend/internal/db"
	"burger-shop/backend/internal/models"
	"burger-shop/backend/internal/receipt"
)

type API struct {
	Store *db.Store
}

func (a *API) Health(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (a *API) Menu(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		methodNotAllowed(w)
		return
	}
	rows, err := a.Store.ListMenu()
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}

	categorySet := map[string]struct{}{}
	var items []models.MenuItem
	order := []string{"Burgers", "Fries", "Drinks", "Snacks"}
	for _, cat := range order {
		categorySet[cat] = struct{}{}
	}

	for _, row := range rows {
		items = append(items, models.MenuItem{
			ID:       row.ID,
			Name:     row.Name,
			Category: row.Category,
			Price:    row.Price,
		})
		if _, ok := categorySet[row.Category]; !ok {
			order = append(order, row.Category)
			categorySet[row.Category] = struct{}{}
		}
	}

	writeJSON(w, http.StatusOK, models.MenuResponse{
		Categories: order,
		Items:      items,
	})
}

func (a *API) NextToken(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		methodNotAllowed(w)
		return
	}
	token, err := a.Store.NextToken()
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, models.TokenResponse{NextToken: token})
}

func (a *API) CreateOrder(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		methodNotAllowed(w)
		return
	}

	var req models.OrderRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}

	qtyItems := make([]struct{ Quantity int }, len(req.Items))
	for i, it := range req.Items {
		qtyItems[i].Quantity = it.Quantity
	}
	if err := db.ValidateCart(qtyItems); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	var lines []struct {
		Name      string
		Category  string
		Price     float64
		Quantity  int
		LineTotal float64
	}
	var totals []float64
	for _, it := range req.Items {
		lt := db.LineTotal(it.Price, it.Quantity)
		lines = append(lines, struct {
			Name      string
			Category  string
			Price     float64
			Quantity  int
			LineTotal float64
		}{it.Name, a.Store.CategoryForItem(it.Name), it.Price, it.Quantity, lt})
		totals = append(totals, lt)
	}
	grand := db.GrandTotal(totals)

	token, createdAtStr, err := a.Store.ConfirmOrder(lines, grand)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}

	createdAt, _ := time.Parse(time.RFC3339, createdAtStr)
	receiptLines := receipt.BuildLines(lines)
	text := receipt.Format(receiptLines, token, grand, createdAt)

	writeJSON(w, http.StatusOK, models.OrderResponse{
		Token:      token,
		GrandTotal: grand,
		Receipt:    text,
		CreatedAt:  createdAtStr,
	})
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

func methodNotAllowed(w http.ResponseWriter) {
	writeError(w, http.StatusMethodNotAllowed, "method not allowed")
}

func CORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
