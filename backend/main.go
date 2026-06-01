package main

import (
	"log"
	"net/http"
	"os"
	"path/filepath"

	"burger-shop/backend/internal/db"
	"burger-shop/backend/internal/handlers"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	dataDir := os.Getenv("DATA_DIR")
	if dataDir == "" {
		wd, _ := os.Getwd()
		dataDir = filepath.Join(wd, "data")
	}

	store, err := db.Open(dataDir)
	if err != nil {
		log.Fatalf("database: %v", err)
	}
	defer store.Close()

	api := &handlers.API{Store: store}
	mux := http.NewServeMux()
	mux.HandleFunc("/api/health", api.Health)
	mux.HandleFunc("/api/menu", api.Menu)
	mux.HandleFunc("/api/token/next", api.NextToken)
	mux.HandleFunc("/api/orders", api.CreateOrder)
	mux.HandleFunc("/api/admin/login", api.AdminLogin)
	mux.HandleFunc("/api/admin/session", api.AdminSession)
	mux.HandleFunc("/api/admin/sales", api.AdminSales)

	addr := ":" + port
	log.Printf("Burger Shop API listening on http://localhost%s", addr)
	if err := http.ListenAndServe(addr, handlers.CORS(mux)); err != nil {
		log.Fatal(err)
	}
}
