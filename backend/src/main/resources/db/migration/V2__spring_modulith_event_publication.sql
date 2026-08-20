-- Flyway Schema Migration: V2__spring_modulith_event_publication.sql
-- Bảng Event Publication phục vụ cơ chế Transactional Outbox / Event Registry của Spring Modulith JPA

CREATE TABLE IF NOT EXISTS event_publication (
    id UUID PRIMARY KEY,
    listener_id VARCHAR(512) NOT NULL,
    event_type VARCHAR(512) NOT NULL,
    serialized_event TEXT NOT NULL,
    publication_date TIMESTAMPTZ NOT NULL,
    completion_date TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_event_publication_by_listener_id_and_serialized_event
ON event_publication (listener_id, serialized_event);

CREATE INDEX IF NOT EXISTS idx_event_publication_by_completion_date
ON event_publication (completion_date);
