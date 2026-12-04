package protocol

import (
	"encoding/json"
	"strings"
	"testing"
)

func TestOutboundMessageMarshalEmptyVsNilAux(t *testing.T) {
	omittedMsg := OutboundMessage{
		Type:      "SYNC",
		WorldTime: 0.5,
	}
	b1, err := json.Marshal(omittedMsg)
	if err != nil {
		t.Fatal(err)
	}
	s1 := string(b1)
	if strings.Contains(s1, `"foods"`) || strings.Contains(s1, `"bloodTrails"`) {
		t.Fatalf("expected nil Foods/BloodTrails omitted, got %s", s1)
	}

	emptyClearedMsg := OutboundMessage{
		Type:        "SYNC",
		Foods:       make(map[string]*WorldFoodDTO),
		BloodTrails: make([]BloodTrailDTO, 0),
		WorldTime:   0.5,
	}
	b2, err := json.Marshal(emptyClearedMsg)
	if err != nil {
		t.Fatal(err)
	}
	s2 := string(b2)
	if !strings.Contains(s2, `"foods":{}`) || !strings.Contains(s2, `"bloodTrails":[]`) {
		t.Fatalf("expected non-nil empty Foods/BloodTrails encoded as {}/[], got %s", s2)
	}

	var roundTrip OutboundMessage
	if err := json.Unmarshal(b2, &roundTrip); err != nil {
		t.Fatal(err)
	}
	if roundTrip.Foods == nil || len(roundTrip.Foods) != 0 {
		t.Fatalf("expected empty non-nil Foods map on roundtrip, got %+v", roundTrip.Foods)
	}
	if roundTrip.BloodTrails == nil || len(roundTrip.BloodTrails) != 0 {
		t.Fatalf("expected empty non-nil BloodTrails slice on roundtrip, got %+v", roundTrip.BloodTrails)
	}
}
