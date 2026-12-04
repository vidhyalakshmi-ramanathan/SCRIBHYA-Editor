-- Create "collaboration_states" table
CREATE TABLE "public"."collaboration_states" (
  "document_id" text NOT NULL,
  "state" bytea NOT NULL,
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("document_id")
);
