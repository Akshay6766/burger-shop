package db

import (
	"database/sql"
	"fmt"
	"os"
	"path/filepath"
	"time"

	_ "modernc.org/sqlite"
)

type Store struct {
	DB *sql.DB
}

func Open(dataDir string) (*Store, error) {
	if err := os.MkdirAll(dataDir, 0o755); err != nil {
		return nil, err
	}
	path := filepath.Join(dataDir, "pos.db")
	database, err := sql.Open("sqlite", "file:"+path+"?_pragma=foreign_keys(1)&_pragma=journal_mode(WAL)")
	if err != nil {
		return nil, err
	}
	if err := database.Ping(); err != nil {
		return nil, err
	}
	s := &Store{DB: database}
	if err := s.migrate(); err != nil {
		return nil, err
	}
	if err := s.seedMenu(); err != nil {
		return nil, err
	}
	return s, nil
}

func (s *Store) migrate() error {
	schema := `
CREATE TABLE IF NOT EXISTS menu_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  price REAL NOT NULL CHECK(price > 0)
);

CREATE TABLE IF NOT EXISTS token_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  last_date TEXT NOT NULL,
  current_token INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO token_state (id, last_date, current_token) VALUES (1, '', 0);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token INTEGER NOT NULL,
  grand_total REAL NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  unit_price REAL NOT NULL,
  quantity INTEGER NOT NULL,
  line_total REAL NOT NULL
);
`
	_, err := s.DB.Exec(schema)
	if err != nil {
		return err
	}
	_, _ = s.DB.Exec(`ALTER TABLE order_items ADD COLUMN category TEXT NOT NULL DEFAULT ''`)
	return nil
}

func (s *Store) seedMenu() error {
	var count int
	if err := s.DB.QueryRow(`SELECT COUNT(*) FROM menu_items`).Scan(&count); err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	seed := []struct {
		name, category string
		price          float64
	}{
		{"Classic Burger", "Burgers", 149},
		{"Cheese Burger", "Burgers", 169},
		{"Chicken Burger", "Burgers", 159},
		{"Double Patty Burger", "Burgers", 249},
		{"Veg Burger", "Burgers", 129},
		{"French Fries", "Fries", 79},
		{"Peri Peri Fries", "Fries", 99},
		{"Cheese Fries", "Fries", 109},
		{"Loaded Fries", "Fries", 129},
		{"Coke", "Drinks", 49},
		{"Pepsi", "Drinks", 49},
		{"Sprite", "Drinks", 49},
		{"Lime Soda", "Drinks", 59},
		{"Cold Coffee", "Drinks", 89},
		{"Nuggets", "Snacks", 119},
		{"Chicken Popcorn", "Snacks", 129},
		{"Sandwich", "Snacks", 139},
		{"Garlic Bread", "Snacks", 99},
		{"Wrap", "Snacks", 149},
		{"Onion Rings", "Snacks", 99},
	}

	tx, err := s.DB.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	stmt, err := tx.Prepare(`INSERT INTO menu_items (name, category, price) VALUES (?, ?, ?)`)
	if err != nil {
		return err
	}
	defer stmt.Close()

	for _, item := range seed {
		if _, err := stmt.Exec(item.name, item.category, item.price); err != nil {
			return err
		}
	}
	return tx.Commit()
}

func (s *Store) ListMenu() ([]struct {
	ID       int64
	Name     string
	Category string
	Price    float64
}, error) {
	rows, err := s.DB.Query(`SELECT id, name, category, price FROM menu_items ORDER BY category, name`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var items []struct {
		ID       int64
		Name     string
		Category string
		Price    float64
	}
	for rows.Next() {
		var it struct {
			ID       int64
			Name     string
			Category string
			Price    float64
		}
		if err := rows.Scan(&it.ID, &it.Name, &it.Category, &it.Price); err != nil {
			return nil, err
		}
		items = append(items, it)
	}
	return items, rows.Err()
}

func (s *Store) today() string {
	return time.Now().Format("2006-01-02")
}

func (s *Store) NextToken() (int, error) {
	tx, err := s.DB.Begin()
	if err != nil {
		return 0, err
	}
	defer tx.Rollback()

	var lastDate string
	var current int
	if err := tx.QueryRow(`SELECT last_date, current_token FROM token_state WHERE id = 1`).Scan(&lastDate, &current); err != nil {
		return 0, err
	}

	today := s.today()
	if lastDate != today {
		current = 0
	}
	next := current + 1
	return next, tx.Rollback()
}

func (s *Store) ConfirmOrder(items []struct {
	Name     string
	Category string
	Price    float64
	Quantity int
	LineTotal float64
}, grandTotal float64) (int, string, error) {
	tx, err := s.DB.Begin()
	if err != nil {
		return 0, "", err
	}
	defer tx.Rollback()

	var lastDate string
	var current int
	if err := tx.QueryRow(`SELECT last_date, current_token FROM token_state WHERE id = 1`).Scan(&lastDate, &current); err != nil {
		return 0, "", err
	}

	today := s.today()
	if lastDate != today {
		current = 0
	}
	token := current + 1
	if _, err := tx.Exec(`UPDATE token_state SET last_date = ?, current_token = ? WHERE id = 1`, today, token); err != nil {
		return 0, "", err
	}

	createdAt := time.Now().UTC().Format(time.RFC3339)
	res, err := tx.Exec(`INSERT INTO orders (token, grand_total, created_at) VALUES (?, ?, ?)`, token, grandTotal, createdAt)
	if err != nil {
		return 0, "", err
	}
	orderID, err := res.LastInsertId()
	if err != nil {
		return 0, "", err
	}

	stmt, err := tx.Prepare(`INSERT INTO order_items (order_id, item_name, category, unit_price, quantity, line_total) VALUES (?, ?, ?, ?, ?, ?)`)
	if err != nil {
		return 0, "", err
	}
	defer stmt.Close()

	for _, it := range items {
		cat := it.Category
		if cat == "" {
			cat = s.CategoryForItem(it.Name)
		}
		if _, err := stmt.Exec(orderID, it.Name, cat, it.Price, it.Quantity, it.LineTotal); err != nil {
			return 0, "", err
		}
	}

	if err := tx.Commit(); err != nil {
		return 0, "", err
	}
	return token, createdAt, nil
}

func (s *Store) Close() error {
	return s.DB.Close()
}

func Round2(v float64) float64 {
	return float64(int(v*100+0.5)) / 100
}

func LineTotal(price float64, qty int) float64 {
	return Round2(price * float64(qty))
}

func GrandTotal(lines []float64) float64 {
	var sum float64
	for _, l := range lines {
		sum += l
	}
	return Round2(sum)
}

func ValidateCart(items []struct {
	Quantity int
}) error {
	if len(items) == 0 {
		return fmt.Errorf("cart is empty")
	}
	for _, it := range items {
		if it.Quantity < 1 || it.Quantity > 99 {
			return fmt.Errorf("invalid quantity")
		}
	}
	return nil
}
