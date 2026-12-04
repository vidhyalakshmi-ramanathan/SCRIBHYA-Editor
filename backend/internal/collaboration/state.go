package collaboration

import "time"

type CollaborationState struct {
	DocumentID string    `gorm:"primaryKey;type:text"`
	State      []byte    `gorm:"type:bytea;not null"`
	UpdatedAt  time.Time `gorm:"not null;default:now()"`
}
