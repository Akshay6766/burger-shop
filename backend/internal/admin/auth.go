package admin

import (
	"crypto/rand"
	"encoding/hex"
	"sync"
	"time"
)

const (
	Username          = "burgershop"
	Password          = "67666766"
	InactivityTimeout = 5 * time.Minute
)

type session struct {
	expiresAt time.Time
}

var (
	sessions   = map[string]session{}
	sessionsMu sync.RWMutex
)

func ValidateCredentials(username, password string) bool {
	return username == Username && password == Password
}

func CreateSession() (string, error) {
	b := make([]byte, 24)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	token := hex.EncodeToString(b)
	sessionsMu.Lock()
	sessions[token] = session{expiresAt: time.Now().Add(InactivityTimeout)}
	sessionsMu.Unlock()
	return token, nil
}

func ValidateToken(token string) bool {
	if token == "" {
		return false
	}
	sessionsMu.RLock()
	sess, ok := sessions[token]
	sessionsMu.RUnlock()
	if !ok || time.Now().After(sess.expiresAt) {
		if ok {
			sessionsMu.Lock()
			delete(sessions, token)
			sessionsMu.Unlock()
		}
		return false
	}
	return true
}

func TouchSession(token string) bool {
	if token == "" {
		return false
	}
	sessionsMu.Lock()
	defer sessionsMu.Unlock()
	if _, ok := sessions[token]; !ok {
		return false
	}
	sessions[token] = session{expiresAt: time.Now().Add(InactivityTimeout)}
	return true
}

func RevokeToken(token string) {
	sessionsMu.Lock()
	delete(sessions, token)
	sessionsMu.Unlock()
}
