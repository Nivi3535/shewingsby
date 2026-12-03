-- Turn on pgvector (must come before the table that uses the vector type)
CREATE EXTENSION IF NOT EXISTS vector; 
-- CreateTable
CREATE TABLE "KnowledgeChunk" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "heading" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "embedding" vector(384),
    "embeddingModel" TEXT NOT NULL DEFAULT 'all-MiniLM-L6-v2',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KnowledgeChunk_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "KnowledgeChunk_source_heading_key" ON "KnowledgeChunk"("source", "heading");
